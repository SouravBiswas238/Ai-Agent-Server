const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/leadsController');

router.post('/search', ctrl.searchLeads);
router.post('/export', ctrl.exportLeadsCSV);

module.exports = router;
