const express = require('express');
const router = express.Router();
const { getSettings, updateSettings } = require('../controllers/settingController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.route('/')
  .get(getSettings)
  .put(protect, adminOnly, updateSettings);

module.exports = router;
