import { useEffect, useState } from 'react';
import { api } from '../api/client.js';

export default function DashboardCard({ cropId, cropName, onClick, active }) {
  const [data, setData] = useState(null);

  useEffect(() => {
    if (!cropId) return;
    api.get('/analytics/summary', { params: { crop: cropId } })
       .then((r) => setData(r.data))
       .catch(() => setData(null));
  }, [cropId]);

  return (
    <button
      onClick={onClick}
      className={
        'card text-left transition hover:shadow-md ' +
        (active ? 'ring-2 ring-brand-500' : '')
      }
    >
      <div className="text-xs uppercase text-slate-500 tracking-wide">{cropName}</div>
      <div className="mt-2 text-2xl font-bold text-brand-700">
        {data ? `${data.avg ?? 0} EGP` : '—'}
      </div>
      <div className="text-xs text-slate-500 mt-1">
        {data ? `min ${data.min ?? 0} · max ${data.max ?? 0} · n=${data.count ?? 0}` : ' '}
      </div>
    </button>
  );
}
