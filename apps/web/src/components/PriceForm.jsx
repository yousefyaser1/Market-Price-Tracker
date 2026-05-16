import { useState } from 'react';
import { api } from '../api/client.js';

export default function PriceForm({ crops, markets, onSaved }) {
  const [form, setForm] = useState({ crop: '', market: '', pricePerKg: '', notes: '' });
  const [busy, setBusy] = useState(false);
  const [err, setErr]   = useState(null);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  async function submit(e) {
    e.preventDefault();
    if (!form.crop || !form.market || !form.pricePerKg) {
      return setErr('Crop, market and price are required.');
    }
    setBusy(true); setErr(null);
    try {
      await api.post('/prices', { ...form, pricePerKg: Number(form.pricePerKg) });
      setForm({ crop: '', market: '', pricePerKg: '', notes: '' });
      onSaved?.();
    } catch (ex) {
      setErr(ex.response?.data?.error ?? 'Save failed.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="card space-y-3">
      <h2 className="text-lg font-semibold text-brand-900">Log a price</h2>

      <select className="input" value={form.crop} onChange={(e) => set('crop', e.target.value)}>
        <option value="">Select crop…</option>
        {crops.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
      </select>

      <select className="input" value={form.market} onChange={(e) => set('market', e.target.value)}>
        <option value="">Select market…</option>
        {markets.map((m) => (
          <option key={m._id} value={m._id}>{m.name} — {m.governorate}</option>
        ))}
      </select>

      <input className="input" type="number" min="0" step="0.01"
             placeholder="Price per kg (EGP)"
             value={form.pricePerKg}
             onChange={(e) => set('pricePerKg', e.target.value)} />

      <textarea className="input" rows="2" maxLength="280"
                placeholder="Notes (optional)"
                value={form.notes}
                onChange={(e) => set('notes', e.target.value)} />

      {err && <p className="text-sm text-red-600">{err}</p>}

      <button className="btn-primary w-full" disabled={busy}>
        {busy ? 'Saving…' : 'Save price'}
      </button>
    </form>
  );
}
