import { useEffect, useState, useCallback } from 'react';
import PriceForm from '../components/PriceForm.jsx';
import FilterBar from '../components/FilterBar.jsx';
import { api } from '../api/client.js';
import { useAuth } from '../store/auth.store.js';

function fmtDate(s) {
  return new Date(s).toLocaleDateString('en-GB', {
    year: 'numeric', month: 'short', day: '2-digit',
  });
}

export default function Prices() {
  const [crops, setCrops]     = useState([]);
  const [markets, setMarkets] = useState([]);
  const [items, setItems]     = useState([]);
  const [filter, setFilter]   = useState({});
  const userId = useAuth((s) => s.user?.id);

  const load = useCallback(async () => {
    const params = {};
    if (filter.crop)   params.crop = filter.crop;
    if (filter.market) params.market = filter.market;
    if (filter.from)   params.from = filter.from;
    if (filter.to)     params.to = filter.to;
    const { data } = await api.get('/prices', { params });
    setItems(data.items);
  }, [filter]);

  useEffect(() => {
    api.get('/crops').then((r) => setCrops(r.data.items));
    api.get('/markets').then((r) => setMarkets(r.data.items));
  }, []);

  useEffect(() => { load(); }, [load]);

  async function onDelete(id) {
    if (!confirm('Delete this record?')) return;
    await api.delete(`/prices/${id}`);
    load();
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-1 space-y-4">
        <PriceForm crops={crops} markets={markets} onSaved={load} />
      </div>

      <div className="lg:col-span-2 space-y-4">
        <FilterBar crops={crops} markets={markets} value={filter} onChange={setFilter} />
        <div className="card p-0 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-100 text-slate-600">
              <tr>
                <th className="text-left p-3">Date</th>
                <th className="text-left p-3">Crop</th>
                <th className="text-left p-3">Market</th>
                <th className="text-right p-3">EGP/kg</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {items.map((p) => (
                <tr key={p._id} className="border-t border-slate-100">
                  <td className="p-3">{fmtDate(p.recordedAt)}</td>
                  <td className="p-3">{p.crop?.name ?? '—'}</td>
                  <td className="p-3">{p.market?.name ?? '—'} <span className="text-slate-400">· {p.market?.governorate}</span></td>
                  <td className="p-3 text-right font-semibold">{p.pricePerKg}</td>
                  <td className="p-3 text-right">
                    {String(p.recordedBy) === String(userId) && (
                      <button onClick={() => onDelete(p._id)} className="text-red-600 hover:underline text-xs">
                        Delete
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {!items.length && (
                <tr><td colSpan="5" className="p-6 text-center text-slate-500">No records.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
