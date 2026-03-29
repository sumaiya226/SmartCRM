import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { leadsAPI, activitiesAPI } from '../services/api';
import { useAuth } from '../components/AuthContext';
import LeadFormModal from '../components/LeadFormModal';
import {
  ArrowLeft, Edit2, Trash2, Phone, FileText, Mail,
  Activity, Plus, Loader2, Star, Building2, User, Calendar,
  TrendingUp, AlertCircle
} from 'lucide-react';

const STATUS_COLORS = {
  new: 'text-blue-400 bg-blue-500/10 border-blue-500/30',
  contacted: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/30',
  qualified: 'text-purple-400 bg-purple-500/10 border-purple-500/30',
  converted: 'text-green-400 bg-green-500/10 border-green-500/30',
  lost: 'text-red-400 bg-red-500/10 border-red-500/30',
};

const ACTIVITY_ICONS = {
  call: <Phone size={13} />,
  note: <FileText size={13} />,
  email: <Mail size={13} />,
  meeting: <Calendar size={13} />,
  status_change: <TrendingUp size={13} />,
  system: <Activity size={13} />,
};

const ACTIVITY_COLORS = {
  call: 'text-green-400 bg-green-500/15',
  note: 'text-blue-400 bg-blue-500/15',
  email: 'text-yellow-400 bg-yellow-500/15',
  meeting: 'text-purple-400 bg-purple-500/15',
  status_change: 'text-orange-400 bg-orange-500/15',
  system: 'text-slate-400 bg-slate-700',
};

const InfoRow = ({ icon: Icon, label, value }) => (
  value ? (
    <div className="flex items-start gap-3">
      <div className="w-7 h-7 rounded-lg bg-slate-800 flex items-center justify-center flex-shrink-0 mt-0.5">
        <Icon size={13} className="text-slate-400" />
      </div>
      <div>
        <p className="text-xs text-slate-500">{label}</p>
        <p className="text-sm text-slate-200 font-medium">{value}</p>
      </div>
    </div>
  ) : null
);

export default function LeadDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { canDelete } = useAuth();

  const [lead, setLead] = useState(null);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [editOpen, setEditOpen] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [actForm, setActForm] = useState({ type: 'note', content: '' });
  const [actLoading, setActLoading] = useState(false);
  const [actError, setActError] = useState('');

  const fetchLead = async () => {
    try {
      const [leadRes, actRes] = await Promise.all([
        leadsAPI.getById(id),
        activitiesAPI.getByLead(id),
      ]);
      setLead(leadRes.data.data.lead);
      setActivities(actRes.data.data.activities);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load lead');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchLead(); }, [id]);

  const handleUpdate = async (data) => {
    await leadsAPI.update(id, data);
    await fetchLead();
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await leadsAPI.delete(id);
      navigate('/leads');
    } finally {
      setDeleting(false);
    }
  };

  const handleAddActivity = async (e) => {
    e.preventDefault();
    if (!actForm.content.trim()) return;
    setActLoading(true);
    setActError('');
    try {
      await activitiesAPI.create({ leadId: id, ...actForm });
      setActForm({ type: 'note', content: '' });
      await fetchLead();
    } catch (err) {
      setActError(err.response?.data?.message || 'Failed to log activity');
    } finally {
      setActLoading(false);
    }
  };

  const scoreColor = lead?.score >= 30 ? 'text-green-400' : lead?.score >= 15 ? 'text-yellow-400' : 'text-slate-400';

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <Loader2 className="animate-spin text-brand-400" size={28} />
    </div>
  );

  if (error) return (
    <div className="flex flex-col items-center justify-center h-64 gap-3">
      <AlertCircle className="text-red-400" size={28} />
      <p className="text-red-400">{error}</p>
      <Link to="/leads" className="btn-secondary text-sm"><ArrowLeft size={14} />Back to Leads</Link>
    </div>
  );

  return (
    <div className="space-y-5 animate-fade-in max-w-5xl">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link to="/leads" className="p-2 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-slate-200 transition-colors">
          <ArrowLeft size={18} />
        </Link>
        <div className="flex-1 min-w-0">
          <h1 className="text-xl font-bold text-white truncate">{lead.name}</h1>
          <p className="text-slate-500 text-sm">{lead.email}</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setEditOpen(true)} className="btn-secondary text-sm">
            <Edit2 size={14} />Edit
          </button>
          {canDelete && (
            <button onClick={() => setDeleteConfirm(true)} className="btn-danger text-sm">
              <Trash2 size={14} />Delete
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Lead info card */}
        <div className="lg:col-span-1 space-y-4">
          <div className="card p-5">
            {/* Score highlight */}
            <div className="flex items-center justify-between mb-5 pb-4 border-b border-slate-800">
              <div>
                <p className="text-xs text-slate-500 mb-1">Lead Score</p>
                <div className="flex items-center gap-2">
                  <Star size={16} className="text-yellow-400" />
                  <span className={`text-3xl font-bold font-mono ${scoreColor}`}>{lead.score}</span>
                </div>
              </div>
              <span className={`px-3 py-1.5 rounded-lg text-sm font-medium border ${STATUS_COLORS[lead.status]}`}>
                {lead.status}
              </span>
            </div>

            <div className="space-y-4">
              <InfoRow icon={Mail} label="Email" value={lead.email} />
              <InfoRow icon={Phone} label="Phone" value={lead.phone} />
              <InfoRow icon={Building2} label="Company" value={lead.company} />
              <InfoRow icon={User} label="Assigned To" value={lead.assignedTo?.name} />
              <InfoRow icon={TrendingUp} label="Source" value={lead.source} />
              <InfoRow icon={Calendar} label="Created" value={new Date(lead.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })} />
            </div>

            {lead.notes && (
              <div className="mt-4 pt-4 border-t border-slate-800">
                <p className="text-xs text-slate-500 mb-1.5">Notes</p>
                <p className="text-sm text-slate-300 leading-relaxed">{lead.notes}</p>
              </div>
            )}
          </div>
        </div>

        {/* Activities panel */}
        <div className="lg:col-span-2 space-y-4">
          {/* Add activity form */}
          <div className="card p-5">
            <h3 className="text-sm font-semibold text-slate-200 mb-4 flex items-center gap-2">
              <Plus size={14} className="text-brand-400" />Log Activity
            </h3>
            {actError && (
              <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm mb-3">{actError}</div>
            )}
            <form onSubmit={handleAddActivity} className="space-y-3">
              <div className="flex gap-3">
                <div className="flex-1">
                  <label className="label">Type</label>
                  <select
                    value={actForm.type}
                    onChange={e => setActForm({ ...actForm, type: e.target.value })}
                    className="input"
                  >
                    {['call', 'note', 'email', 'meeting'].map(t => (
                      <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="label">Content</label>
                <textarea
                  value={actForm.content}
                  onChange={e => setActForm({ ...actForm, content: e.target.value })}
                  placeholder="Describe what happened..."
                  rows={2}
                  className="input resize-none"
                  required
                />
              </div>
              <button type="submit" disabled={actLoading} className="btn-primary">
                {actLoading ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
                Log Activity
              </button>
            </form>
          </div>

          {/* Activity timeline */}
          <div className="card p-5">
            <h3 className="text-sm font-semibold text-slate-200 mb-4 flex items-center gap-2">
              <Activity size={14} className="text-brand-400" />
              Activity Timeline
              <span className="ml-auto text-xs text-slate-500 font-normal">{activities.length} events</span>
            </h3>

            {activities.length === 0 ? (
              <p className="text-slate-500 text-sm text-center py-8">No activities logged yet.</p>
            ) : (
              <div className="space-y-0">
                {activities.map((act, i) => (
                  <div key={act._id} className="relative flex gap-4">
                    {/* Timeline line */}
                    {i < activities.length - 1 && (
                      <div className="absolute left-3.5 top-8 bottom-0 w-px bg-slate-800" />
                    )}
                    {/* Icon */}
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 mt-1 z-10 ${ACTIVITY_COLORS[act.type] || 'text-slate-400 bg-slate-700'}`}>
                      {ACTIVITY_ICONS[act.type] || <Activity size={13} />}
                    </div>
                    {/* Content */}
                    <div className="flex-1 pb-5">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm text-slate-300 leading-snug">{act.content}</p>
                        <span className="text-xs text-slate-600 whitespace-nowrap flex-shrink-0">
                          {new Date(act.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 mt-0.5">
                        {act.performedBy?.name || 'System'} · {act.type}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Edit modal */}
      <LeadFormModal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        onSave={handleUpdate}
        lead={lead}
      />

      {/* Delete confirm */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setDeleteConfirm(false)} />
          <div className="relative card p-6 w-full max-w-sm shadow-2xl animate-slide-up">
            <h3 className="text-lg font-bold text-white mb-2">Delete Lead?</h3>
            <p className="text-slate-400 text-sm mb-5">
              Permanently delete <strong className="text-slate-200">{lead.name}</strong> and all activities?
            </p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteConfirm(false)} className="btn-secondary flex-1 justify-center">Cancel</button>
              <button onClick={handleDelete} disabled={deleting} className="btn-danger flex-1 justify-center">
                {deleting ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
