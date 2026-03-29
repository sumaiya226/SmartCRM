import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { leadsAPI, authAPI } from '../services/api';
import { useAuth } from '../components/AuthContext';
import LeadFormModal from '../components/LeadFormModal';
import {
  Plus, Search, Trash2, Edit2, Eye, Loader2,
  ChevronLeft, ChevronRight, Filter, Star, RefreshCw
} from 'lucide-react';

const StatusBadge = ({ status }) => <span className={`badge-${status}`}>{status}</span>;

const ScoreBar = ({ score }) => {
  const pct = Math.min(100, score);
  const color = score >= 30 ? 'bg-green-500' : score >= 15 ? 'bg-yellow-500' : 'bg-slate-600';
  return (
    <div className="flex items-center gap-2">
      <div className="w-16 h-1.5 bg-slate-700 rounded-full overflow-hidden">
        <div className={`h-full rounded-full transition-all ${color}`} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-xs font-mono text-slate-400">{score}</span>
    </div>
  );
};

export default function LeadsPage() {
  const { canDelete, isAdmin, isManager, user } = useAuth();
  const [leads, setLeads] = useState([]);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [salesUsers, setSalesUsers] = useState([]);

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingLead, setEditingLead] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    try {
      const res = await leadsAPI.getAll({ page, limit: 10, search, status: statusFilter });
      setLeads(res.data.data);
      setPagination(res.data.pagination);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter]);

  useEffect(() => { fetchLeads(); }, [fetchLeads]);

  useEffect(() => {
    if (isAdmin || isManager) {
      authAPI.getUsers().then(res => setSalesUsers(res.data.data.users.filter(u => u.role === 'sales' && u.isActive)));
    }
  }, [isAdmin, isManager]);

  const handleSearch = (e) => { e.preventDefault(); setSearch(searchInput); setPage(1); };

  const handleCreate = async (data) => { await leadsAPI.create(data); fetchLeads(); };
  const handleUpdate = async (data) => { await leadsAPI.update(editingLead._id, data); fetchLeads(); };

  const handleDelete = async () => {
    if (!deleteConfirm) return;
    setDeleting(true);
    try {
      await leadsAPI.delete(deleteConfirm._id);
      setDeleteConfirm(null);
      fetchLeads();
    } finally {
      setDeleting(false);
    }
  };

  const openEdit = (lead) => { setEditingLead(lead); setModalOpen(true); };
  const openCreate = () => { setEditingLead(null); setModalOpen(true); };

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Leads</h1>
          <p className="text-slate-500 text-sm">
            {pagination.totalCount ?? 0} total leads
          </p>
        </div>
        <button onClick={openCreate} className="btn-primary">
          <Plus size={16} />Add Lead
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <form onSubmit={handleSearch} className="flex gap-2 flex-1">
          <div className="relative flex-1">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text" value={searchInput}
              onChange={e => setSearchInput(e.target.value)}
              placeholder="Search by name, email, company..."
              className="input pl-9"
            />
          </div>
          <button type="submit" className="btn-secondary px-3">
            <Search size={14} />
          </button>
        </form>
        <div className="flex items-center gap-2">
          <Filter size={14} className="text-slate-500" />
          <select
            value={statusFilter}
            onChange={e => { setStatusFilter(e.target.value); setPage(1); }}
            className="input w-36"
          >
            <option value="">All Status</option>
            {['new','contacted','qualified','converted','lost'].map(s => (
              <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
            ))}
          </select>
          {(search || statusFilter) && (
            <button onClick={() => { setSearch(''); setSearchInput(''); setStatusFilter(''); setPage(1); }} className="btn-secondary px-3">
              <RefreshCw size={14} />
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-800">
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Lead</th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3 hidden md:table-cell">Company</th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Status</th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3 hidden lg:table-cell">Score</th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3 hidden lg:table-cell">Assigned</th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3 hidden sm:table-cell">Created</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {loading ? (
                <tr><td colSpan={7} className="text-center py-16">
                  <Loader2 className="animate-spin text-brand-400 mx-auto" size={24} />
                </td></tr>
              ) : leads.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-16 text-slate-500">
                  No leads found. <button onClick={openCreate} className="text-brand-400 hover:underline ml-1">Create one?</button>
                </td></tr>
              ) : leads.map((lead) => (
                <tr key={lead._id} className="hover:bg-slate-800/30 transition-colors">
                  <td className="px-4 py-3">
                    <div>
                      <p className="text-sm font-medium text-slate-200">{lead.name}</p>
                      <p className="text-xs text-slate-500">{lead.email}</p>
                    </div>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    <span className="text-sm text-slate-400">{lead.company || '—'}</span>
                  </td>
                  <td className="px-4 py-3"><StatusBadge status={lead.status} /></td>
                  <td className="px-4 py-3 hidden lg:table-cell"><ScoreBar score={lead.score} /></td>
                  <td className="px-4 py-3 hidden lg:table-cell">
                    <span className="text-xs text-slate-400">{lead.assignedTo?.name || 'Unassigned'}</span>
                  </td>
                  <td className="px-4 py-3 hidden sm:table-cell">
                    <span className="text-xs text-slate-500">{new Date(lead.createdAt).toLocaleDateString()}</span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1 justify-end">
                      <Link to={`/leads/${lead._id}`} className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-700 hover:text-slate-200 transition-colors">
                        <Eye size={14} />
                      </Link>
                      <button onClick={() => openEdit(lead)} className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-700 hover:text-brand-400 transition-colors">
                        <Edit2 size={14} />
                      </button>
                      {canDelete && (
                        <button onClick={() => setDeleteConfirm(lead)} className="p-1.5 rounded-lg text-slate-500 hover:bg-red-500/10 hover:text-red-400 transition-colors">
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="px-4 py-3 border-t border-slate-800 flex items-center justify-between">
            <span className="text-xs text-slate-500">
              Page {pagination.currentPage} of {pagination.totalPages} · {pagination.totalCount} leads
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => setPage(p => p - 1)}
                disabled={!pagination.hasPrevPage}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                onClick={() => setPage(p => p + 1)}
                disabled={!pagination.hasNextPage}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Create/Edit modal */}
      <LeadFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={editingLead ? handleUpdate : handleCreate}
        lead={editingLead}
        salesUsers={salesUsers}
      />

      {/* Delete confirm modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setDeleteConfirm(null)} />
          <div className="relative card p-6 w-full max-w-sm shadow-2xl animate-slide-up">
            <h3 className="text-lg font-bold text-white mb-2">Delete Lead?</h3>
            <p className="text-slate-400 text-sm mb-5">
              This will permanently delete <strong className="text-slate-200">{deleteConfirm.name}</strong> and all associated activities.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteConfirm(null)} className="btn-secondary flex-1 justify-center">Cancel</button>
              <button onClick={handleDelete} disabled={deleting} className="btn-danger flex-1 justify-center">
                {deleting ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
