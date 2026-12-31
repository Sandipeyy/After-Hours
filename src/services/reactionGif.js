const API_BASE = 'https://nekos.best/api/v2';
const USER_AGENT = 'After-Hours (https://github.com/Sandipeyy/After-Hours)';

async function getReactionGif(category) {
  const response = await fetch(`${API_BASE}/${encodeURIComponent(category)}`, {
    headers: { 'User-Agent': USER_AGENT },
    signal: AbortSignal.timeout(8000)
  });

  if (!response.ok) {
    throw new Error(`Reaction GIF service returned HTTP ${response.status}`);
  }

  const payload = await response.json();
  const url = payload.results?.[0]?.url;

  if (!url || !url.startsWith('https://')) {
    throw new Error('Reaction GIF service returned no usable GIF.');
  }

  return { url, animeName: payload.results[0].anime_name || null };
}

module.exports = { getReactionGif };
