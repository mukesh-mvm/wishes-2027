/**
 * Free, open, CORS-enabled Trending Songs service.
 * - Uses iTunes Search API (country=IN) for live Hindi, Bollywood, Punjabi & global hits (30s previews).
 * - Uses Audius API for free global full-length MP3 tracks.
 */

const AUDIUS_BASE = 'https://api.audius.co/v1';
const ITUNES_BASE = 'https://itunes.apple.com/search';
const APP_NAME = 'ny2027-studio';

export const TRENDING_CATEGORIES = [
  { id: 'new-year-wishes', label: '🎆 New Year Wishes', source: 'new-year-mix' },
  { id: 'hindi-trending', label: '🔥 Hindi Trending', source: 'itunes', query: 'hindi latest hit songs', country: 'IN' },
  { id: 'new-year-party', label: '🎉 Party Hindi', source: 'itunes', query: 'bollywood dance party hits', country: 'IN' },
  { id: 'arijit', label: '🎶 Arijit Singh', source: 'itunes', query: 'arijit singh top songs', country: 'IN' },
  { id: 'punjabi', label: '🥁 Punjabi Hits', source: 'itunes', query: 'latest punjabi hit songs', country: 'IN' },
  { id: 'romantic-hindi', label: '❤️ Romantic', source: 'itunes', query: 'hindi romantic love songs', country: 'IN' },
  { id: 'global-trending', label: '🌍 Global MP3', source: 'audius' },
];

export async function fetchAudiusTrending(limit = 14) {
  const res = await fetch(
    `${AUDIUS_BASE}/tracks/trending?limit=${limit}&time=week&app_name=${APP_NAME}`
  );
  if (!res.ok) throw new Error('Unable to load global trending tracks.');
  const json = await res.json();
  const list = Array.isArray(json?.data) ? json.data : [];

  return list
    .filter((item) => item && item.id && item.title)
    .map((item) => ({
      id: `audius-${item.id}`,
      title: item.title,
      artist: item.user?.name || item.user?.handle || 'Independent Artist',
      artwork: item.artwork?.['150x150'] || item.artwork?.['480x480'] || null,
      url: `${AUDIUS_BASE}/tracks/${item.id}/stream?app_name=${APP_NAME}`,
      duration: Number(item.duration) || 0,
      source: 'Global',
      format: 'Full MP3',
      plays: Number(item.play_count) || 0,
    }));
}

export async function searchItunesTracks(query, limit = 14, country = 'IN') {
  const clean = (query || '').trim();
  if (!clean) return [];

  const params = new URLSearchParams({
    term: clean,
    entity: 'song',
    media: 'music',
    country,
    limit: String(limit),
  });
  const res = await fetch(`${ITUNES_BASE}?${params.toString()}`);
  if (!res.ok) throw new Error('Unable to load songs right now.');
  const json = await res.json();
  const list = Array.isArray(json?.results) ? json.results : [];

  return list
    .filter((item) => item && item.previewUrl && item.trackName)
    .map((item) => ({
      id: `itunes-${item.trackId}`,
      title: item.trackName,
      artist: item.artistName || 'Unknown Artist',
      artwork: item.artworkUrl100 || item.artworkUrl60 || null,
      url: item.previewUrl,
      duration: 30,
      source: 'Trending',
      format: '30s Audio',
      genre: item.primaryGenreName || '',
    }));
}

export async function fetchTrendingByCategory(categoryId) {
  const cat =
    TRENDING_CATEGORIES.find((c) => c.id === categoryId) || TRENDING_CATEGORIES[0];

  if (cat.source === 'new-year-mix') {
    const [hindiNewYear, globalNewYear] = await Promise.allSettled([
      searchItunesTracks('happy new year hindi song', 8, 'IN'),
      searchItunesTracks('happy new year wishes song', 6, 'IN'),
    ]);

    const seen = new Set();
    const combined = [];
    const addList = (result) => {
      if (result.status !== 'fulfilled' || !Array.isArray(result.value)) return;
      for (const track of result.value) {
        if (!seen.has(track.id)) {
          seen.add(track.id);
          combined.push(track);
        }
      }
    };
    addList(hindiNewYear);
    addList(globalNewYear);
    return combined;
  }

  if (cat.source === 'audius') {
    try {
      const tracks = await fetchAudiusTrending(14);
      if (tracks.length > 0) return tracks;
    } catch {
      // Fallback to iTunes global hits if Audius is temporarily slow
    }
    return searchItunesTracks('top global party hits', 14, 'US');
  }

  return searchItunesTracks(cat.query, 14, cat.country || 'IN');
}

export function formatPlayCount(count) {
  if (!count) return '';
  if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1)}M plays`;
  if (count >= 1_000) return `${Math.round(count / 1_000)}K plays`;
  return `${count} plays`;
}
