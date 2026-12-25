const { Router } = require('express');

const router = Router();

// GET /api/ping - simple test endpoint to confirm a GitHub Actions deploy reached the server
router.get('/', (_req, res) => {
  res.json({ pong: true, message: 'Deploy test from GitHub Actions', serverTime: new Date().toISOString() });
});

module.exports = router;
