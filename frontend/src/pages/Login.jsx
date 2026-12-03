import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Sprout, UserCheck, Shield, Tractor } from 'lucide-react';

export default function Login() {
  const [mode, setMode] = useState('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('farmer@smartagri.com');
  const [password, setPassword] = useState('Farmer@123');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState('FARMER');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await register({ fullName, email, password, phone, role });
      }
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (demoEmail, demoPass) => {
    setMode('login');
    setEmail(demoEmail);
    setPassword(demoPass);
    setError('');
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-emerald-50 via-stone-50 to-emerald-100/60 px-4 py-8">
      <div className="w-full max-w-md rounded-2xl border border-emerald-900/10 bg-white p-8 shadow-lg">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-700 text-white shadow-md">
            <Sprout className="h-7 w-7" />
          </div>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-800">
            Smart Agriculture System
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Farm Operations & Crop Lifecycle Management Platform
          </p>
        </div>

        {/* Mode Toggle */}
        <div className="mt-6 grid grid-cols-2 rounded-xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => { setMode('login'); setError(''); }}
            className={`rounded-lg py-2 text-xs font-semibold transition ${
              mode === 'login' ? 'bg-white text-emerald-800 shadow-sm' : 'text-slate-600 hover:text-slate-800'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => { setMode('register'); setEmail(''); setPassword(''); setError(''); }}
            className={`rounded-lg py-2 text-xs font-semibold transition ${
              mode === 'register' ? 'bg-white text-emerald-800 shadow-sm' : 'text-slate-600 hover:text-slate-800'
            }`}
          >
            Create Account
          </button>
        </div>

        {error && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
          {mode === 'register' && (
            <>
              <div>
                <label className="block text-xs font-medium text-slate-600">Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Vikram Deshmukh"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-800 focus:border-emerald-600 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600">Phone</label>
                  <input
                    type="tel"
                    placeholder="+91 98..."
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-800 focus:border-emerald-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">Account Role *</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-800 focus:border-emerald-600 focus:outline-none"
                  >
                    <option value="FARMER">Farmer</option>
                    <option value="FARM_WORKER">Farm Worker</option>
                  </select>
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-600">Email Address *</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="name@smartagri.com"
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-800 focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600">Password *</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              placeholder="Minimum 6 characters"
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-800 focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-emerald-700 py-2.5 text-sm font-semibold text-white shadow hover:bg-emerald-800 disabled:opacity-50"
          >
            {loading
              ? 'Please wait...'
              : mode === 'login'
                ? 'Sign In to Dashboard'
                : 'Register & Continue'}
          </button>
        </form>

        {/* Quick-Fill Demo Accounts */}
        <div className="mt-6 border-t border-slate-100 pt-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Quick Demo Access (Click to Fill)
          </p>
          <div className="mt-2.5 grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => fillDemo('farmer@smartagri.com', 'Farmer@123')}
              className="flex flex-col items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50/70 p-2 text-[11px] font-semibold text-emerald-800 hover:bg-emerald-100"
            >
              <Tractor className="h-4 w-4 text-emerald-700" />
              Farmer
            </button>
            <button
              type="button"
              onClick={() => fillDemo('worker@smartagri.com', 'Worker@123')}
              className="flex flex-col items-center gap-1 rounded-lg border border-amber-200 bg-amber-50/70 p-2 text-[11px] font-semibold text-amber-800 hover:bg-amber-100"
            >
              <UserCheck className="h-4 w-4 text-amber-700" />
              Worker
            </button>
            <button
              type="button"
              onClick={() => fillDemo('admin@smartagri.com', 'Admin@123')}
              className="flex flex-col items-center gap-1 rounded-lg border border-blue-200 bg-blue-50/70 p-2 text-[11px] font-semibold text-blue-800 hover:bg-blue-100"
            >
              <Shield className="h-4 w-4 text-blue-700" />
              Admin
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
