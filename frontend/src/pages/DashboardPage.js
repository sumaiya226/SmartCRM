import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { dashboardAPI } from '../services/api';
import { useAuth } from '../components/AuthContext';
import {
  Users, TrendingUp, CheckCircle, XCircle, Star, Activity,
  Phone, FileText, ArrowUpRight, Loader2, RefreshCw
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell, Legend
} from 'recharts';

const MONTH_NAMES = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const STATUS_COLORS = { new: '#3b82f6', contacted: '#f59e0b', qualified: '#a855f7', converted: '#22c55e', lost: '#ef4444' };
const PIE_COLORS = ['#6366f1','#22c55e','#f59e0b','#ef4444','#a855f7'];

const StatCard = ({ icon: Icon, label, value, color, sub }) => (
  <div className="card p-5 flex items-center gap-4 hover:border-slate-700 transition-colors">
    <div className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}>
      <Icon size={20} />
    </div>
    <div className="min-w-0">
      <p className="text-slate-400 text-xs font-medium">{label}</p>
      <p className="text-2xl font-bold text-white">{value}</p>
      {sub && <p className="text-slate-500 text-xs mt-0.5">{sub}</p>}
    </div>
  </div>
);

const activityIcon = (type) => {
  const map = { call: <Phone size={12} />, note: <FileText size={12} />, email: <ArrowUpRight size={12} />, system: <Activity size={12} />, status_change: <TrendingUp size={12} /> };
  return map[type] || <Activity size={12} />;
};

export default function DashboardPage() {
  const { user, isAdmin, isManager } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboard = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await dashboardAPI.getStats();
      setData(res.data.data);
    } catch (err) {
      setError('Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchDashboard(); }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <Loader2 className="animate-spin text-brand-400" size={28} />
    </div>
  );

  if (error) return (
    <div className="flex flex-col items-center justify-center h-64 gap-3">
      <p className="text-red-400">{error}</p>
      <button onClick={fetchDashboard} className="btn-secondary text-sm"><RefreshCw size={14} />Retry</button>
    </div>
  );

  const { overview, topLeads, recentActivities, sourceBreakdown, monthlyTrend } = data;

  const trendData = monthlyTrend.map(({ _id, count }) => ({
    month: MONTH_NAMES[_id.month - 1],
    leads: count,
  }));

  const statusData = [
    { name: 'New', value: overview.newLeads },
    { name: 'Contacted', value: overview.contactedLeads },
    { name: 'Qualified', value: overview.qualifiedLeads },
    { name: 'Converted', value: overview.convertedLeads },
    { name: 'Lost', value: overview.lostLeads },
  ].filter(d => d.value > 0);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Dashboard</h1>
          <p className="text-slate-500 text-sm mt-0.5">
            {isAdmin ? 'Full team overview' : isManager ? 'Team performance overview' : 'Your pipeline overview'}
          </p>
        </div>
        <button onClick={fetchDashboard} className="btn-secondary text-sm">
          <RefreshCw size={14} />Refresh
        </button>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Users} label="Total Leads" value={overview.totalLeads} color="bg-brand-600/20 text-brand-400" />
        <StatCard icon={TrendingUp} label="New Leads" value={overview.newLeads} color="bg-blue-500/20 text-blue-400" />
        <StatCard icon={CheckCircle} label="Converted" value={overview.convertedLeads} color="bg-green-500/20 text-green-400" sub={`${overview.conversionRate}% rate`} />
        <StatCard icon={XCircle} label="Lost" value={overview.lostLeads} color="bg-red-500/20 text-red-400" />
      </div>

      {(isAdmin || isManager) && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Lead trend chart */}
          <div className="card p-5 lg:col-span-2">
            <h3 className="text-sm font-semibold text-slate-200 mb-4">Lead Volume (6 months)</h3>
            {trendData.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={trendData}>
                  <defs>
                    <linearGradient id="leadGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8, color: '#e2e8f0' }} />
                  <Area type="monotone" dataKey="leads" stroke="#6366f1" fill="url(#leadGrad)" strokeWidth={2} dot={{ fill: '#6366f1', r: 3 }} />
                </AreaChart>
              </ResponsiveContainer>
            ) : <p className="text-slate-500 text-sm text-center py-12">No trend data yet</p>}
          </div>

          {/* Status breakdown pie */}
          <div className="card p-5">
            <h3 className="text-sm font-semibold text-slate-200 mb-4">Lead Status Mix</h3>
            {statusData.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={statusData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                    {statusData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8, color: '#e2e8f0' }} />
                  <Legend iconSize={8} wrapperStyle={{ fontSize: 11, color: '#94a3b8' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : <p className="text-slate-500 text-sm text-center py-12">No data yet</p>}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Top leads by score */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
              <Star size={14} className="text-yellow-400" />Top Scoring Leads
            </h3>
            <Link to="/leads" className="text-xs text-brand-400 hover:text-brand-300">View all →</Link>
          </div>
          {topLeads.length > 0 ? (
            <div className="space-y-2">
              {topLeads.map((lead) => (
                <Link key={lead._id} to={`/leads/${lead._id}`} className="flex items-center justify-between p-3 rounded-lg bg-slate-800/60 hover:bg-slate-800 transition-colors">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-200 truncate">{lead.name}</p>
                    <p className="text-xs text-slate-500 truncate">{lead.company || lead.email}</p>
                  </div>
                  <div className="flex items-center gap-2.5 flex-shrink-0 ml-3">
                    <span className={`badge-${lead.status}`}>{lead.status}</span>
                    <span className="text-xs font-mono font-bold text-yellow-400">{lead.score}pts</span>
                  </div>
                </Link>
              ))}
            </div>
          ) : <p className="text-slate-500 text-sm text-center py-8">No leads yet</p>}
        </div>

        {/* Recent activity */}
        <div className="card p-5">
          <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2 mb-4">
            <Activity size={14} className="text-brand-400" />Recent Activity
          </h3>
          {recentActivities.length > 0 ? (
            <div className="space-y-2">
              {recentActivities.map((act) => (
                <div key={act._id} className="flex items-start gap-3 p-3 rounded-lg bg-slate-800/60">
                  <div className="w-6 h-6 rounded-full bg-brand-600/20 text-brand-400 flex items-center justify-center flex-shrink-0 mt-0.5">
                    {activityIcon(act.type)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-slate-300 truncate">{act.content}</p>
                    <p className="text-xs text-slate-600 mt-0.5">
                      {act.leadId?.name} · {new Date(act.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : <p className="text-slate-500 text-sm text-center py-8">No recent activity</p>}
        </div>
      </div>
    </div>
  );
}
