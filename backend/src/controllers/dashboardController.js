const dashboardService = require('../services/dashboardService');
const { sendSuccess } = require('../utils/responseUtils');

/**
 * GET /dashboard
 * Get dashboard statistics (role-aware)
 */
const getDashboard = async (req, res, next) => {
  try {
    const stats = await dashboardService.getDashboardStats(req.user._id, req.user.role);
    return sendSuccess(res, 200, 'Dashboard data fetched', stats);
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboard };
