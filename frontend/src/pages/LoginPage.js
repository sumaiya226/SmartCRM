import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../components/AuthContext';
import { Zap, Eye, EyeOff, AlertCircle } from 'lucide-react';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(form.email, form.password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const demoAccounts = [
    { role: 'Admin', email: 'admin@smartcrm.com', pwd: 'admin123' },
    { role: 'Manager', email: 'manager@smartcrm.com', pwd: 'manager123' },
    { role: 'Sales', email: 'sales@smartcrm.com', pwd: 'sales123' },
  ];

  return (
    <div className="min-h-screen bg-slate-950 flex">
      {/* Left panel - decorative */}
      <div className="hidden lg:flex flex-1 bg-gradient-to-br from-brand-900/40 via-slate-900 to-slate-950 items-center justify-center p-12 border-r border-slate-800 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_var(--tw-gradient-stops))] from-brand-600/10 via-transparent to-transparent" />
        <div className="relative z-10 max-w-md">
          <div className="flex items-center gap-3 mb-10">
            <div className="w-12 h-12 bg-brand-600 rounded-xl flex items-center justify-center shadow-lg shadow-brand-600/30">
              <Zap size={22} className="text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">SmartCRM Lite</h1>
              <p className="text-slate-400 text-sm">Intelligent Lead Management</p>
            </div>
          </div>
          <div className="space-y-5">
            {[
              { icon: '🤖', title: 'AI Lead Scoring', desc: 'Automatically score leads based on company, source, and behavior signals.' },
              { icon: '⚡', title: 'Auto Assignment', desc: 'Leads are instantly assigned to available sales reps.' },
              { icon: '📊', title: 'Live Dashboard', desc: 'Real-time analytics and pipeline visibility across your team.' },
            ].map(({ icon, title, desc }) => (
              <div key={title} className="flex gap-4 p-4 rounded-xl bg-slate-800/40 border border-slate-700/50">
                <span className="text-2xl flex-shrink-0">{icon}</span>
                <div>
                  <p className="font-semibold text-slate-200 text-sm">{title}</p>
                  <p className="text-slate-500 text-xs mt-0.5">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel - login form */}
      <div className="w-full lg:w-[460px] flex flex-col items-center justify-center p-8">
        <div className="w-full max-w-sm">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2.5 mb-8 justify-center">
            <div className="w-9 h-9 bg-brand-600 rounded-lg flex items-center justify-center">
              <Zap size={18} className="text-white" />
            </div>
            <span className="text-xl font-bold text-white">SmartCRM Lite</span>
          </div>

          <h2 className="text-2xl font-bold text-white mb-1">Welcome back</h2>
          <p className="text-slate-400 text-sm mb-8">Sign in to your CRM workspace</p>

          {error && (
            <div className="flex items-center gap-2.5 p-3.5 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm mb-5 animate-fade-in">
              <AlertCircle size={15} className="flex-shrink-0" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Email address</label>
              <input
                type="email" name="email" value={form.email}
                onChange={handleChange} required
                placeholder="you@company.com"
                className="input"
              />
            </div>
            <div>
              <label className="label">Password</label>
              <div className="relative">
                <input
                  type={showPwd ? 'text' : 'password'} name="password"
                  value={form.password} onChange={handleChange} required
                  placeholder="••••••••"
                  className="input pr-11"
                />
                <button
                  type="button" onClick={() => setShowPwd(!showPwd)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
                >
                  {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-2.5 mt-2">
              {loading ? (
                <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Signing in...</>
              ) : 'Sign in'}
            </button>
          </form>

          <p className="text-center text-sm text-slate-500 mt-5">
            No account?{' '}
            <Link to="/signup" className="text-brand-400 hover:text-brand-300 font-medium transition-colors">
              Create one
            </Link>
          </p>

          {/* Demo credentials */}
          <div className="mt-8 p-4 rounded-xl bg-slate-900 border border-slate-800">
            <p className="text-xs font-semibold text-slate-400 mb-3 uppercase tracking-wider">Demo Accounts</p>
            <div className="space-y-2">
              {demoAccounts.map(({ role, email, pwd }) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => setForm({ email, password: pwd })}
                  className="w-full flex items-center justify-between text-xs p-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 transition-colors text-left"
                >
                  <span className={`badge-${role.toLowerCase()} mr-2`}>{role}</span>
                  <span className="text-slate-300 flex-1 truncate">{email}</span>
                  <span className="text-slate-500 font-mono ml-2">{pwd}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
