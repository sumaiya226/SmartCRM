import React, { useState, useEffect } from 'react';
import { X, Loader2 } from 'lucide-react';

const STATUSES = ['new', 'contacted', 'qualified', 'converted', 'lost'];
const SOURCES = ['website', 'referral', 'cold-call', 'social', 'other'];

const defaultForm = {
  name: '', email: '', phone: '', company: '',
  status: 'new', source: 'other', notes: '',
};

export default function LeadFormModal({ open, onClose, onSave, lead, salesUsers = [] }) {
  const [form, setForm] = useState(defaultForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setForm(lead ? {
        name: lead.name || '',
        email: lead.email || '',
        phone: lead.phone || '',
        company: lead.company || '',
        status: lead.status || 'new',
        source: lead.source || 'other',
        notes: lead.notes || '',
        assignedTo: lead.assignedTo?._id || lead.assignedTo || '',
      } : defaultForm);
      setError('');
    }
  }, [open, lead]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.name.trim() || !form.email.trim()) { setError('Name and email are required'); return; }
    setLoading(true);
    try {
      await onSave(form);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save lead');
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-lg card p-6 shadow-2xl animate-slide-up max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold text-white">{lead ? 'Edit Lead' : 'Add New Lead'}</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white transition-colors">
            <X size={18} />
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm mb-4 animate-fade-in">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 sm:col-span-1">
              <label className="label">Name *</label>
              <input type="text" name="name" value={form.name} onChange={handleChange} required placeholder="Jane Smith" className="input" />
            </div>
            <div className="col-span-2 sm:col-span-1">
              <label className="label">Email *</label>
              <input type="email" name="email" value={form.email} onChange={handleChange} required placeholder="jane@company.com" className="input" />
            </div>
            <div className="col-span-2 sm:col-span-1">
              <label className="label">Phone</label>
              <input type="tel" name="phone" value={form.phone} onChange={handleChange} placeholder="+1 555 000 0000" className="input" />
            </div>
            <div className="col-span-2 sm:col-span-1">
              <label className="label">Company</label>
              <input type="text" name="company" value={form.company} onChange={handleChange} placeholder="Acme Corp" className="input" />
            </div>
            <div>
              <label className="label">Status</label>
              <select name="status" value={form.status} onChange={handleChange} className="input">
                {STATUSES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Source</label>
              <select name="source" value={form.source} onChange={handleChange} className="input">
                {SOURCES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
              </select>
            </div>
            {salesUsers.length > 0 && (
              <div className="col-span-2">
                <label className="label">Assign To (Sales Rep)</label>
                <select name="assignedTo" value={form.assignedTo || ''} onChange={handleChange} className="input">
                  <option value="">Auto-assign</option>
                  {salesUsers.map(u => <option key={u._id} value={u._id}>{u.name} ({u.email})</option>)}
                </select>
              </div>
            )}
            <div className="col-span-2">
              <label className="label">Notes</label>
              <textarea name="notes" value={form.notes} onChange={handleChange} placeholder="Any additional details..." rows={3} className="input resize-none" />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1 justify-center">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary flex-1 justify-center">
              {loading ? <><Loader2 size={15} className="animate-spin" />Saving...</> : (lead ? 'Save Changes' : 'Create Lead')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
