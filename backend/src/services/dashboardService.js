const Lead = require('../models/Lead');
const User = require('../models/User');
const Activity = require('../models/Activity');
const logger = require('../utils/logger');

/**
 * Get dashboard statistics
 * Role-aware: sales reps see only their data
 */
const getDashboardStats = async (userId, userRole) => {
  // Build base query based on role
  const baseQuery = userRole === 'sales' ? { assignedTo: userId } : {};

  // Parallel queries for performance
  const [
    totalLeads,
    newLeads,
    contactedLeads,
    qualifiedLeads,
    convertedLeads,
    lostLeads,
    totalUsers,
    recentActivities,
    topLeads,
  ] = await Promise.all([
    Lead.countDocuments(baseQuery),
    Lead.countDocuments({ ...baseQuery, status: 'new' }),
    Lead.countDocuments({ ...baseQuery, status: 'contacted' }),
    Lead.countDocuments({ ...baseQuery, status: 'qualified' }),
    Lead.countDocuments({ ...baseQuery, status: 'converted' }),
    Lead.countDocuments({ ...baseQuery, status: 'lost' }),
    userRole !== 'sales' ? User.countDocuments({ isActive: true }) : Promise.resolve(null),
    Activity.find()
      .populate('leadId', 'name email')
      .populate('performedBy', 'name')
      .sort({ createdAt: -1 })
      .limit(5),
    Lead.find(baseQuery)
      .sort({ score: -1 })
      .limit(5)
      .populate('assignedTo', 'name email'),
  ]);

  // Conversion rate
  const conversionRate = totalLeads > 0 ? ((convertedLeads / totalLeads) * 100).toFixed(1) : 0;

  // Lead source breakdown (admin/manager only)
  let sourceBreakdown = [];
  if (userRole !== 'sales') {
    sourceBreakdown = await Lead.aggregate([
      { $group: { _id: '$source', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);
  }

  // Monthly lead trend (last 6 months)
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

  const monthlyTrend = await Lead.aggregate([
    { $match: { ...baseQuery, createdAt: { $gte: sixMonthsAgo } } },
    {
      $group: {
        _id: {
          year: { $year: '$createdAt' },
          month: { $month: '$createdAt' },
        },
        count: { $sum: 1 },
      },
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
  ]);

  logger.info('DASHBOARD', `Dashboard stats fetched for role: ${userRole}`);

  return {
    overview: {
      totalLeads,
      newLeads,
      contactedLeads,
      qualifiedLeads,
      convertedLeads,
      lostLeads,
      conversionRate: parseFloat(conversionRate),
      ...(totalUsers !== null && { totalUsers }),
    },
    topLeads,
    recentActivities,
    sourceBreakdown,
    monthlyTrend,
  };
};

module.exports = { getDashboardStats };
