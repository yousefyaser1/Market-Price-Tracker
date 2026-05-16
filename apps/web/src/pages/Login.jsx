import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client.js';
import { useAuth } from '../store/auth.store.js';

export default function Login() {
  const [email, setEmail]       = useState('demo@farmer.local');
  const [password, setPassword] = useState('demo1234');
  const [err, setErr]           = useState(null);
  const [busy, setBusy]         = useState(false);
  const login = useAuth((s) => s.login);
  const nav   = useNavigate();

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setErr(null);
    try {
      const { data } = await api.post('/auth/login', { email, password });
      login(data.user, data.token);
      nav('/');
    } catch (ex) {
      setErr(ex.response?.data?.error ?? 'Login failed.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-brand-50 p-4">
      <form onSubmit={submit} className="card w-full max-w-sm space-y-4">
        <div className="text-center">
          <div className="text-3xl">🌱</div>
          <h1 className="text-xl font-bold text-brand-900 mt-1">Market Price Tracker</h1>
          <p className="text-sm text-slate-500">Log in to continue</p>
        </div>
        <input className="input" type="email" placeholder="Email"
               value={email} onChange={(e) => setEmail(e.target.value)} />
        <input className="input" type="password" placeholder="Password"
               value={password} onChange={(e) => setPassword(e.target.value)} />
        {err && <p className="text-sm text-red-600">{err}</p>}
        <button className="btn-primary w-full" disabled={busy}>
          {busy ? 'Signing in…' : 'Log in'}
        </button>
        <p className="text-xs text-center text-slate-500">
          New here? <Link to="/register" className="text-brand-700 underline">Create an account</Link>
        </p>
        <p className="text-xs text-center text-slate-400">
          Demo: demo@farmer.local / demo1234
        </p>
      </form>
    </div>
  );
}
