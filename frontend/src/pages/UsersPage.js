import React, { useEffect, useState } from 'react';
import { authAPI } from '../services/api';
import { useAuth } from '../components/AuthContext';
import {
  Users2, Shield, UserCheck, TrendingUp, Loader2,
  ToggleLeft, ToggleRight, ChevronDown, RefreshCw
} from 'lucide-react';

const RoleBadge = ({ role }) => {
  const map = { admin: 'badge-admin', manager: 'badge-manager', sales: 'badge-sales' };
  return <span className={map[role] || 'badge-sales'}>{role}</span>;
};

export default function UsersPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await authAPI.getUsers();
      setUsers(res.data.data.users);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleRoleChange = async (userId, newRole) => {
    setUpdatingId(userId);
    try {
      await authAPI.updateRole(userId, newRole);
      await fetchUsers();
    } finally {
      setUpdatingId(null);
    }
  };

  const handleToggleStatus = async (userId) => {
    setUpdatingId(userId);
    try {
      await authAPI.toggleStatus(userId);
      await fetchUsers();
    } finally {
      setUpdatingId(null);
    }
  };

  const stats = {
    total: users.length,
    admin: users.filter(u => u.role === 'admin').length,
    manager: users.filter(u => u.role === 'manager').length,
    sales: users.filter(u => u.role === 'sales').length,
    active: users.filter(u => u.isActive).length,
  };

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">User Management</h1>
          <p className="text-slate-500 text-sm">Manage team members and their roles</p>
        </div>
        <button onClick={fetchUsers} className="btn-secondary text-sm">
          <RefreshCw size={14} />Refresh
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Users', value: stats.total, icon: Users2, color: 'bg-brand-600/20 text-brand-400' },
          { label: 'Active', value: stats.active, icon: UserCheck, color: 'bg-green-500/20 text-green-400' },
          { label: 'Managers', value: stats.manager, icon: TrendingUp, color: 'bg-purple-500/20 text-purple-400' },
          { label: 'Sales Reps', value: stats.sales, icon: Shield, color: 'bg-blue-500/20 text-blue-400' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="card p-4 flex items-center gap-3">
            <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${color}`}>
              <Icon size={16} />
            </div>
            <div>
              <p className="text-xs text-slate-500">{label}</p>
              <p className="text-xl font-bold text-white">{value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Users table */}
      <div className="card overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="animate-spin text-brand-400" size={24} />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-800">
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">User</th>
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Role</th>
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3 hidden sm:table-cell">Status</th>
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3 hidden md:table-cell">Last Login</th>
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3 hidden md:table-cell">Joined</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {users.map((u) => {
                  const isSelf = u._id === currentUser._id;
                  const isUpdating = updatingId === u._id;
                  return (
                    <tr key={u._id} className={`hover:bg-slate-800/30 transition-colors ${!u.isActive ? 'opacity-50' : ''}`}>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-brand-600/20 border border-brand-500/30 flex items-center justify-center text-brand-400 font-bold text-sm flex-shrink-0">
                            {u.name[0].toUpperCase()}
                          </div>
                          <div>
                            <p className="text-sm font-medium text-slate-200">
                              {u.name}
                              {isSelf && <span className="ml-2 text-xs text-slate-500">(you)</span>}
                            </p>
                            <p className="text-xs text-slate-500">{u.email}</p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3">
                        {isSelf ? (
                          <RoleBadge role={u.role} />
                        ) : (
                          <div className="relative inline-block">
                            <select
                              value={u.role}
                              onChange={e => handleRoleChange(u._id, e.target.value)}
                              disabled={isUpdating}
                              className="appearance-none bg-slate-800 border border-slate-700 text-slate-200 text-xs rounded-lg pl-3 pr-7 py-1.5 focus:outline-none focus:ring-1 focus:ring-brand-500 cursor-pointer disabled:opacity-50"
                            >
                              <option value="admin">Admin</option>
                              <option value="manager">Manager</option>
                              <option value="sales">Sales</option>
                            </select>
                            <ChevronDown size={11} className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                          </div>
                        )}
                      </td>

                      <td className="px-4 py-3 hidden sm:table-cell">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${u.isActive ? 'bg-green-500/20 text-green-400' : 'bg-slate-700 text-slate-400'}`}>
                          {u.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>

                      <td className="px-4 py-3 hidden md:table-cell">
                        <span className="text-xs text-slate-500">
                          {u.lastLogin ? new Date(u.lastLogin).toLocaleDateString() : 'Never'}
                        </span>
                      </td>

                      <td className="px-4 py-3 hidden md:table-cell">
                        <span className="text-xs text-slate-500">
                          {new Date(u.createdAt).toLocaleDateString()}
                        </span>
                      </td>

                      <td className="px-4 py-3 text-right">
                        {!isSelf && (
                          <button
                            onClick={() => handleToggleStatus(u._id)}
                            disabled={isUpdating}
                            title={u.isActive ? 'Deactivate user' : 'Activate user'}
                            className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg transition-colors disabled:opacity-50 ${
                              u.isActive
                                ? 'text-red-400 hover:bg-red-500/10 border border-red-500/20'
                                : 'text-green-400 hover:bg-green-500/10 border border-green-500/20'
                            }`}
                          >
                            {isUpdating ? (
                              <Loader2 size={12} className="animate-spin" />
                            ) : u.isActive ? (
                              <><ToggleRight size={12} />Deactivate</>
                            ) : (
                              <><ToggleLeft size={12} />Activate</>
                            )}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Legend */}
      <div className="card p-4">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Role Permissions</p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { role: 'Admin', color: 'badge-admin', perms: ['Full system access', 'Manage all users', 'Delete any lead', 'View all analytics'] },
            { role: 'Manager', color: 'badge-manager', perms: ['View all leads', 'Delete leads', 'View team analytics', 'Assign leads'] },
            { role: 'Sales', color: 'badge-sales', perms: ['View assigned leads', 'Create new leads', 'Log activities', 'Update lead status'] },
          ].map(({ role, color, perms }) => (
            <div key={role} className="p-3 rounded-lg bg-slate-800/50">
              <span className={`${color} mb-2 block w-fit`}>{role}</span>
              <ul className="space-y-1">
                {perms.map(p => (
                  <li key={p} className="text-xs text-slate-500 flex items-center gap-1.5">
                    <span className="w-1 h-1 rounded-full bg-slate-600 flex-shrink-0" />
                    {p}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
