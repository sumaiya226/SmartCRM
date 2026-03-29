const Activity = require('../models/Activity');
const Lead = require('../models/Lead');
const { createError } = require('../utils/errorUtils');
const logger = require('../utils/logger');

/**
 * Create a new activity for a lead
 */
const createActivity = async ({ leadId, type, content }, performedBy) => {
  // Verify lead exists
  const lead = await Lead.findById(leadId);
  if (!lead) throw createError(404, 'Lead not found');

  const activity = await Activity.create({
    leadId,
    type,
    content,
    performedBy,
  });

  await activity.populate('performedBy', 'name email role');

  logger.crm('ACTIVITY', `Activity logged: [${type}] for lead ${leadId} by ${performedBy}`);

  return activity;
};

/**
 * Get all activities for a lead
 */
const getActivitiesByLead = async (leadId) => {
  const lead = await Lead.findById(leadId);
  if (!lead) throw createError(404, 'Lead not found');

  const activities = await Activity.find({ leadId })
    .populate('performedBy', 'name email role')
    .sort({ createdAt: -1 });

  return activities;
};

module.exports = { createActivity, getActivitiesByLead };
