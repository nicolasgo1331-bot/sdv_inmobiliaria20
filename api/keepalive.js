/* Mantiene activo el proyecto de Supabase.
   Vercel ejecuta esta función una vez por día (ver "crons" en vercel.json) y hace una consulta mínima a la base,
   para que Supabase no la pause por inactividad. No modifica datos. */
global.window = global.window || {};
require('../config.js');
const CFG = global.window.SITE_CONFIG || global.window.SDV_CONFIG || {};

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') return res.status(405).json({ ok: false });
  if (!CFG.SUPABASE_URL || !CFG.SUPABASE_ANON_KEY) return res.status(200).json({ ok: true, skipped: 'sin Supabase configurado' });
  try {
    const r = await fetch(`${CFG.SUPABASE_URL}/rest/v1/properties?select=id&limit=1`, {
      headers: { apikey: CFG.SUPABASE_ANON_KEY, Authorization: `Bearer ${CFG.SUPABASE_ANON_KEY}` },
      signal: AbortSignal.timeout(15000)
    });
    return res.status(200).json({ ok: r.ok, status: r.status, at: new Date().toISOString() });
  } catch (e) {
    return res.status(200).json({ ok: false, error: String((e && e.message) || e).slice(0, 120) });
  }
};
