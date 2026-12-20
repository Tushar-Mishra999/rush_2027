const { Router } = require('express');
const { supabase, isSupabaseConfigured } = require('../config/supabase');

const router = Router();

// GET /api/health - liveness check (used by Render)
router.get('/', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'rush-backend',
    uptime: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

// GET /api/health/db - verifies Supabase connectivity
router.get('/db', async (_req, res) => {
  if (!isSupabaseConfigured) {
    return res.status(503).json({
      status: 'error',
      database: 'not_configured',
      message: 'Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in backend/.env',
    });
  }

  const { error } = await supabase.from('health_check').select('id').limit(1);

  // PGRST205 / 42P01 = table missing, but the request still reached the database.
  const reachable = !error || ['PGRST205', '42P01'].includes(error.code);
  if (!reachable) {
    return res.status(503).json({ status: 'error', database: 'unreachable', message: error.message });
  }

  res.json({
    status: 'ok',
    database: 'connected',
    note: error ? 'Connected, but the health_check table does not exist yet (see README).' : undefined,
  });
});

module.exports = router;
