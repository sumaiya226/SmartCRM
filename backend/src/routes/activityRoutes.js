const express = require('express');
const router = express.Router();
const activityController = require('../controllers/activityController');
const { authenticate } = require('../middleware/authMiddleware');

router.use(authenticate);

router.post('/', activityController.createActivity);
router.get('/:leadId', activityController.getActivitiesByLead);

module.exports = router;
