const activityService = require('../services/activityService');
const { sendSuccess } = require('../utils/responseUtils');

/**
 * POST /activities
 * Log a new activity
 */
const createActivity = async (req, res, next) => {
  try {
    const activity = await activityService.createActivity(req.body, req.user._id);
    return sendSuccess(res, 201, 'Activity logged successfully', { activity });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /activities/:leadId
 * Get all activities for a lead
 */
const getActivitiesByLead = async (req, res, next) => {
  try {
    const activities = await activityService.getActivitiesByLead(req.params.leadId);
    return sendSuccess(res, 200, 'Activities fetched', { activities });
  } catch (error) {
    next(error);
  }
};

module.exports = { createActivity, getActivitiesByLead };
