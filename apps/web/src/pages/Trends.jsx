import { useEffect, useState } from 'react';
import TrendChart from '../components/TrendChart.jsx';
import { api } from '../api/client.js';

export default function Trends() {
  const [crops, setCrops] = useState([]);
  const [crop, setCrop]   = useState('');
  const [days, setDays]   = useState(30);

  useEffect(() => {
    api.get('/crops').then((r) => {
      setCrops(r.data.items);
      setCrop(r.data.items[0]?._id ?? '');
    });
  }, []);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-brand-900">Price trends</h1>
      <div className="card flex flex-wrap items-end gap-3">
        <div className="flex-1 min-w-[200px]">
          <label className="block text-xs text-slate-500 mb-1">Crop</label>
          <select className="input" value={crop} onChange={(e) => setCrop(e.target.value)}>
            {crops.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
          </select>
        </div>
        <div className="flex gap-2">
          {[7, 30, 90].map((d) => (
            <button key={d} onClick={() => setDays(d)}
                    className={'btn ' + (d === days ? 'btn-primary' : 'btn-ghost')}>
              {d}d
            </button>
          ))}
        </div>
      </div>
      <TrendChart cropId={crop} days={days} />
    </div>
  );
}
