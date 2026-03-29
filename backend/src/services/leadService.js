const User = require('../models/User');
const Lead = require('../models/Lead');
const Activity = require('../models/Activity');
const { createError } = require('../utils/errorUtils');
const logger = require('../utils/logger');

// ─────────────────────────────────────────
// 🤖 LEAD SCORING ENGINE
// ─────────────────────────────────────────

/**
 * Calculate lead score based on lead attributes
 * Rules:
 *   +20  if status is "new"
 *   +10  if company is provided
 *   +5   if email contains "gmail"
 *   +15  if status is "qualified"
 *   +10  if source is "referral"
 *   -10  if status is "lost"
 */
const calculateLeadScore = (leadData) => {
  let score = 0;
  const breakdown = [];

  if (leadData.status === 'new') {
    score += 20;
    breakdown.push({ rule: 'New lead', points: 20 });
  }

  if (leadData.status === 'qualified') {
    score += 15;
    breakdown.push({ rule: 'Qualified lead', points: 15 });
  }

  if (leadData.status === 'lost') {
    score -= 10;
    breakdown.push({ rule: 'Lost lead', points: -10 });
  }

  if (leadData.company && leadData.company.trim() !== '') {
    score += 10;
    breakdown.push({ rule: 'Company provided', points: 10 });
  }

  if (leadData.email && leadData.email.toLowerCase().includes('gmail')) {
    score += 5;
    breakdown.push({ rule: 'Gmail email (personal, lower intent)', points: 5 });
  }

  if (leadData.source === 'referral') {
    score += 10;
    breakdown.push({ rule: 'Referral source (high trust)', points: 10 });
  }

  if (leadData.phone && leadData.phone.trim() !== '') {
    score += 5;
    breakdown.push({ rule: 'Phone provided', points: 5 });
  }

  logger.crm('SCORING', `Lead score calculated: ${score}`, { breakdown });

  return { score: Math.max(0, score), breakdown };
};

// ─────────────────────────────────────────
// ⚡ AUTO ASSIGNMENT ENGINE
// ─────────────────────────────────────────

/**
 * Automatically assign a lead to a random active sales rep
 */
const autoAssignLead = async () => {
  const salesUsers = await User.find({ role: 'sales', isActive: true });

  if (salesUsers.length === 0) {
    logger.warn('ASSIGNMENT', 'No active sales users found for auto-assignment');
    return null;
  }

  const randomIndex = Math.floor(Math.random() * salesUsers.length);
  const assignedUser = salesUsers[randomIndex];

  logger.crm('ASSIGNMENT', `Lead auto-assigned to: ${assignedUser.name} (${assignedUser.email})`);

  return assignedUser._id;
};

// ─────────────────────────────────────────
// ⚙️ WORKFLOW ENGINE
// ─────────────────────────────────────────

/**
 * Process workflow rules when a lead is created or updated
 * This is the rule-based automation engine
 */
const processWorkflow = async (lead, action = 'created') => {
  logger.crm('WORKFLOW', `Processing workflow for lead: ${lead.name} | Action: ${action}`);

  const workflowActions = [];

  // Rule 1: New lead → schedule follow-up
  if (lead.status === 'new') {
    const msg = `Follow-up scheduled for new lead: ${lead.name}`;
    console.log(`🔔 NOTIFICATION: ${msg}`);
    logger.crm('WORKFLOW', msg);
    workflowActions.push({ rule: 'auto_followup', message: msg });

    // Log system activity
    await Activity.create({
      leadId: lead._id,
      type: 'system',
      content: 'Automated: Follow-up task scheduled (workflow engine)',
      metadata: { rule: 'auto_followup', triggeredBy: action },
    });
  }

  // Rule 2: Converted lead → send congratulations notification
  if (lead.status === 'converted') {
    const msg = `🎉 Lead converted! Congratulations notification sent for: ${lead.name}`;
    console.log(`🔔 NOTIFICATION: ${msg}`);
    logger.crm('WORKFLOW', msg);
    workflowActions.push({ rule: 'conversion_alert', message: msg });

    await Activity.create({
      leadId: lead._id,
      type: 'system',
      content: 'Automated: Lead marked as converted. CRM record updated.',
      metadata: { rule: 'conversion_alert', triggeredBy: action },
    });
  }

  // Rule 3: High-score lead (score >= 30) → priority flag
  if (lead.score >= 30) {
    const msg = `⭐ High-value lead detected (score: ${lead.score}): ${lead.name}`;
    console.log(`🔔 NOTIFICATION: ${msg}`);
    logger.crm('WORKFLOW', msg);
    workflowActions.push({ rule: 'high_value_alert', message: msg });
  }

  return workflowActions;
};

// ─────────────────────────────────────────
// 🧑‍💼 LEAD CRUD SERVICES
// ─────────────────────────────────────────

/**
 * Create a new lead with scoring + auto-assignment + workflow
 */
const createLead = async (leadData, createdBy) => {
  // Calculate score
  const { score } = calculateLeadScore(leadData);

  // Auto-assign to a sales rep if not already assigned
  let assignedTo = leadData.assignedTo;
  if (!assignedTo) {
    assignedTo = await autoAssignLead();
  }

  const lead = await Lead.create({
    ...leadData,
    score,
    assignedTo,
    createdBy,
  });

  // Populate for response
  await lead.populate([
    { path: 'assignedTo', select: 'name email role' },
    { path: 'createdBy', select: 'name email' },
  ]);

  // Log activity
  await Activity.create({
    leadId: lead._id,
    type: 'system',
    content: `Lead created by system. Score: ${score}. Auto-assigned to: ${lead.assignedTo?.name || 'Unassigned'}`,
    performedBy: createdBy,
    metadata: { score, autoAssigned: !leadData.assignedTo },
  });

  // Run workflow engine
  await processWorkflow(lead, 'created');

  logger.crm('LEAD', `Lead created: ${lead.name} | Score: ${score}`);

  return lead;
};

/**
 * Get leads with pagination, search, and filtering
 */
const getLeads = async ({ page = 1, limit = 10, search = '', status = '', assignedTo = '', userId, userRole }) => {
  const query = {};

  // Role-based filtering: sales reps only see their own leads
  if (userRole === 'sales') {
    query.assignedTo = userId;
  }

  // Filter by assignedTo (for admin/manager)
  if (assignedTo && userRole !== 'sales') {
    query.assignedTo = assignedTo;
  }

  // Filter by status
  if (status) {
    query.status = status;
  }

  // Search by name, email, or company
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { company: { $regex: search, $options: 'i' } },
    ];
  }

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const totalCount = await Lead.countDocuments(query);

  const leads = await Lead.find(query)
    .populate('assignedTo', 'name email role')
    .populate('createdBy', 'name email')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit));

  return {
    leads,
    pagination: {
      currentPage: parseInt(page),
      totalPages: Math.ceil(totalCount / parseInt(limit)),
      totalCount,
      limit: parseInt(limit),
      hasNextPage: skip + leads.length < totalCount,
      hasPrevPage: parseInt(page) > 1,
    },
  };
};

/**
 * Get a single lead by ID
 */
const getLeadById = async (leadId, userId, userRole) => {
  const lead = await Lead.findById(leadId)
    .populate('assignedTo', 'name email role')
    .populate('createdBy', 'name email');

  if (!lead) throw createError(404, 'Lead not found');

  // Sales reps can only view their assigned leads
  if (userRole === 'sales' && lead.assignedTo?._id.toString() !== userId.toString()) {
    throw createError(403, 'You do not have permission to view this lead');
  }

  return lead;
};

/**
 * Update a lead and recalculate score
 */
const updateLead = async (leadId, updateData, userId, userRole) => {
  const lead = await Lead.findById(leadId);
  if (!lead) throw createError(404, 'Lead not found');

  // Sales reps can only update their assigned leads
  if (userRole === 'sales' && lead.assignedTo?.toString() !== userId.toString()) {
    throw createError(403, 'You do not have permission to update this lead');
  }

  const oldStatus = lead.status;

  // Recalculate score with updated data
  const mergedData = { ...lead.toObject(), ...updateData };
  const { score } = calculateLeadScore(mergedData);
  updateData.score = score;

  const updatedLead = await Lead.findByIdAndUpdate(leadId, updateData, {
    new: true,
    runValidators: true,
  }).populate([
    { path: 'assignedTo', select: 'name email role' },
    { path: 'createdBy', select: 'name email' },
  ]);

  // Log status change activity
  if (oldStatus !== updatedLead.status) {
    await Activity.create({
      leadId: lead._id,
      type: 'status_change',
      content: `Status changed from "${oldStatus}" to "${updatedLead.status}"`,
      performedBy: userId,
      metadata: { oldStatus, newStatus: updatedLead.status },
    });
  }

  // Re-run workflow engine
  await processWorkflow(updatedLead, 'updated');

  logger.crm('LEAD', `Lead updated: ${updatedLead.name} | New score: ${score}`);

  return updatedLead;
};

/**
 * Delete a lead and its activities
 */
const deleteLead = async (leadId, userRole) => {
  // Only admin and manager can delete leads
  if (userRole === 'sales') {
    throw createError(403, 'Sales reps cannot delete leads');
  }

  const lead = await Lead.findByIdAndDelete(leadId);
  if (!lead) throw createError(404, 'Lead not found');

  // Clean up associated activities
  await Activity.deleteMany({ leadId });

  logger.crm('LEAD', `Lead deleted: ${lead.name} (${lead.email})`);

  return lead;
};

module.exports = {
  createLead,
  getLeads,
  getLeadById,
  updateLead,
  deleteLead,
  calculateLeadScore,
  autoAssignLead,
  processWorkflow,
};
