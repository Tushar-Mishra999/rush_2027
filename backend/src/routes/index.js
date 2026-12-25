const { Router } = require('express');
const health = require('./health');
const version = require('./version');

const router = Router();

router.use('/health', health);
router.use('/version', version);
// Future feature routers: router.use('/events', require('./events')); etc.

module.exports = router;
