const leadService = require('../services/leadService');
const { sendSuccess, sendPaginatedSuccess } = require('../utils/responseUtils');

/**
 * POST /leads
 * Create a new lead
 */
const createLead = async (req, res, next) => {
  try {
    const lead = await leadService.createLead(req.body, req.user._id);
    return sendSuccess(res, 201, 'Lead created successfully', { lead });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /leads
 * Get all leads with pagination and search
 */
const getLeads = async (req, res, next) => {
  try {
    const { page, limit, search, status, assignedTo } = req.query;

    const result = await leadService.getLeads({
      page,
      limit,
      search,
      status,
      assignedTo,
      userId: req.user._id,
      userRole: req.user.role,
    });

    return sendPaginatedSuccess(res, 'Leads fetched successfully', result.leads, result.pagination);
  } catch (error) {
    next(error);
  }
};

/**
 * GET /leads/:id
 * Get a single lead
 */
const getLeadById = async (req, res, next) => {
  try {
    const lead = await leadService.getLeadById(req.params.id, req.user._id, req.user.role);
    return sendSuccess(res, 200, 'Lead fetched', { lead });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /leads/:id
 * Update a lead
 */
const updateLead = async (req, res, next) => {
  try {
    const lead = await leadService.updateLead(req.params.id, req.body, req.user._id, req.user.role);
    return sendSuccess(res, 200, 'Lead updated successfully', { lead });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /leads/:id
 * Delete a lead (admin/manager only)
 */
const deleteLead = async (req, res, next) => {
  try {
    await leadService.deleteLead(req.params.id, req.user.role);
    return sendSuccess(res, 200, 'Lead deleted successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = { createLead, getLeads, getLeadById, updateLead, deleteLead };
