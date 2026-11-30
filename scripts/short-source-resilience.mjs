// Keep original source success times: a new attempt is not a new observation.
export async function collectShortSources(jobs, previous = {}, now = new Date().toISOString()) {
  const rows = {}, sources = {}, cache = { ...previous };
  // Sequential: preserve the official endpoint's existing request pacing.
  for (const [key, job] of Object.entries(jobs)) {
    try {
      const fresh = await job();
      if (!Array.isArray(fresh) || !fresh.length) throw new Error('No source rows returned');
      cache[key] = { rows: fresh, lastSuccessAt: now };
      rows[key] = fresh;
      sources[key] = { status: 'ok', attemptedAt: now, lastSuccessAt: now };
    } catch (error) {
      const saved = previous[key];
      rows[key] = Array.isArray(saved?.rows) ? saved.rows : [];
      sources[key] = { status: rows[key].length ? 'stale' : 'error', attemptedAt: now, lastSuccessAt: saved?.lastSuccessAt || null, error: String(error.message).slice(0,300) };
    }
  }
  return { rows, sources, cache };
}
