import { useEffect, useState, useCallback } from 'react';
import { api } from '../api/client.js';

export default function Alerts() {
  const [crops, setCrops]     = useState([]);
  const [markets, setMarkets] = useState([]);
  const [items, setItems]     = useState([]);
  const [form, setForm] = useState({ crop: '', market: '', op: 'gte', value: '' });

  const load = useCallback(async () => {
    const { data } = await api.get('/alerts');
    setItems(data.items);
  }, []);

  useEffect(() => {
    api.get('/crops').then((r) => setCrops(r.data.items));
    api.get('/markets').then((r) => setMarkets(r.data.items));
    load();
  }, [load]);

  async function add(e) {
    e.preventDefault();
    if (!form.crop || !form.value) return;
    await api.post('/alerts', { ...form, value: Number(form.value) });
    setForm({ crop: '', market: '', op: 'gte', value: '' });
    load();
  }
  async function toggle(id) { await api.patch(`/alerts/${id}/toggle`); load(); }
  async function remove(id) {
    if (!confirm('Delete this alert?')) return;
    await api.delete(`/alerts/${id}`); load();
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <form onSubmit={add} className="card space-y-3 lg:col-span-1">
        <h2 className="text-lg font-semibold text-brand-900">New alert</h2>
        <select className="input" value={form.crop}
                onChange={(e) => setForm({ ...form, crop: e.target.value })}>
          <option value="">Select crop…</option>
          {crops.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
        </select>
        <select className="input" value={form.market}
                onChange={(e) => setForm({ ...form, market: e.target.value })}>
          <option value="">Any market</option>
          {markets.map((m) => (
            <option key={m._id} value={m._id}>{m.name} — {m.governorate}</option>
          ))}
        </select>
        <div className="flex gap-2">
          <select className="input w-32" value={form.op}
                  onChange={(e) => setForm({ ...form, op: e.target.value })}>
            <option value="gte">≥</option>
            <option value="lte">≤</option>
          </select>
          <input className="input flex-1" type="number" min="0" step="0.01"
                 placeholder="Threshold (EGP/kg)"
                 value={form.value}
                 onChange={(e) => setForm({ ...form, value: e.target.value })} />
        </div>
        <button className="btn-primary w-full">Create alert</button>
      </form>

      <div className="card lg:col-span-2 p-0 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-100 text-slate-600">
            <tr>
              <th className="text-left p-3">Crop</th>
              <th className="text-left p-3">Market</th>
              <th className="text-left p-3">Rule</th>
              <th className="text-left p-3">Latest</th>
              <th className="text-left p-3">Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {items.map((a) => (
              <tr key={a._id} className="border-t border-slate-100">
                <td className="p-3">{a.crop?.name ?? '—'}</td>
                <td className="p-3">{a.market?.name ?? 'Any'}</td>
                <td className="p-3">{a.op === 'gte' ? '≥' : '≤'} {a.value}</td>
                <td className="p-3">{a.latest ? `${a.latest.pricePerKg} EGP` : '—'}</td>
                <td className="p-3">
                  {!a.active && <span className="text-slate-400">paused</span>}
                  {a.active && a.triggered && (
                    <span className="text-amber-600 font-medium">🔔 triggered</span>
                  )}
                  {a.active && !a.triggered && <span className="text-slate-500">watching</span>}
                </td>
                <td className="p-3 text-right whitespace-nowrap">
                  <button onClick={() => toggle(a._id)} className="btn-ghost text-xs">
                    {a.active ? 'Pause' : 'Resume'}
                  </button>
                  <button onClick={() => remove(a._id)} className="text-red-600 text-xs ml-2 hover:underline">
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {!items.length && (
              <tr><td colSpan="6" className="p-6 text-center text-slate-500">No alerts yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
