import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client.js';
import { useAuth } from '../store/auth.store.js';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', governorate: '' });
  const [err, setErr]   = useState(null);
  const [busy, setBusy] = useState(false);
  const login = useAuth((s) => s.login);
  const nav   = useNavigate();

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setErr(null);
    try {
      const { data } = await api.post('/auth/register', form);
      login(data.user, data.token);
      nav('/');
    } catch (ex) {
      setErr(ex.response?.data?.error ?? 'Registration failed.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-brand-50 p-4">
      <form onSubmit={submit} className="card w-full max-w-sm space-y-3">
        <h1 className="text-xl font-bold text-brand-900 text-center">Create account</h1>
        <input className="input" placeholder="Full name"
               value={form.name} onChange={(e) => set('name', e.target.value)} />
        <input className="input" type="email" placeholder="Email"
               value={form.email} onChange={(e) => set('email', e.target.value)} />
        <input className="input" type="password" placeholder="Password (min 6 chars)"
               value={form.password} onChange={(e) => set('password', e.target.value)} />
        <input className="input" placeholder="Governorate (optional)"
               value={form.governorate} onChange={(e) => set('governorate', e.target.value)} />
        {err && <p className="text-sm text-red-600">{err}</p>}
        <button className="btn-primary w-full" disabled={busy}>
          {busy ? 'Creating…' : 'Sign up'}
        </button>
        <p className="text-xs text-center text-slate-500">
          Already have an account? <Link to="/login" className="text-brand-700 underline">Log in</Link>
        </p>
      </form>
    </div>
  );
}
