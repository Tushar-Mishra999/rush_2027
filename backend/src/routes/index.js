const { Router } = require('express');
const health = require('./health');

const router = Router();

router.use('/health', health);
// Future feature routers: router.use('/events', require('./events')); etc.

module.exports = router;
