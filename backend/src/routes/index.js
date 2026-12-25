const { Router } = require('express');
const health = require('./health');
const version = require('./version');
const ping = require('./ping');

const router = Router();

router.use('/health', health);
router.use('/version', version);
router.use('/ping', ping);
// Future feature routers: router.use('/events', require('./events')); etc.

module.exports = router;
