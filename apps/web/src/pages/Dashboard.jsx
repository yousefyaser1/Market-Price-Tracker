import { useEffect, useState } from 'react';
import DashboardCard from '../components/DashboardCard.jsx';
import TrendChart from '../components/TrendChart.jsx';
import { api } from '../api/client.js';

export default function Dashboard() {
  const [crops, setCrops] = useState([]);
  const [active, setActive] = useState(null);

  useEffect(() => {
    api.get('/crops').then((r) => {
      setCrops(r.data.items);
      setActive(r.data.items[0]?._id);
    });
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-brand-900">Today’s market overview</h1>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
        {crops.map((c) => (
          <DashboardCard
            key={c._id}
            cropId={c._id}
            cropName={c.name}
            active={c._id === active}
            onClick={() => setActive(c._id)}
          />
        ))}
      </div>

      <section>
        <h2 className="text-lg font-semibold mb-2 text-slate-800">30-day price trend with 7-day forecast</h2>
        <TrendChart cropId={active} withForecast />
      </section>
    </div>
  );
}
