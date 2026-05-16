import { useEffect, useState } from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart, CategoryScale, LinearScale, PointElement,
  LineElement, Tooltip, Legend, Filler,
} from 'chart.js';
import { api } from '../api/client.js';

Chart.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend, Filler);

export default function TrendChart({ cropId, days = 30, withForecast = false }) {
  const [series,   setSeries]   = useState([]);
  const [forecast, setForecast] = useState([]);

  useEffect(() => {
    if (!cropId) return;
    if (withForecast) {
      api.get('/analytics/forecast', { params: { crop: cropId } })
         .then((r) => { setSeries(r.data.series); setForecast(r.data.forecast); })
         .catch(() => { setSeries([]); setForecast([]); });
    } else {
      api.get('/analytics/trend', { params: { crop: cropId, days } })
         .then((r) => { setSeries(r.data.series); setForecast([]); })
         .catch(() => setSeries([]));
    }
  }, [cropId, days, withForecast]);

  const labels = [
    ...series.map((p) => p.date),
    ...forecast.map((_, i) => `+${i + 1}d`),
  ];

  const data = {
    labels,
    datasets: [
      {
        label: 'Avg price (EGP/kg)',
        data: [...series.map((p) => p.avg), ...Array(forecast.length).fill(null)],
        borderColor: '#059669',
        backgroundColor: 'rgba(5,150,105,0.15)',
        fill: true,
        tension: 0.3,
        pointRadius: 2,
      },
      ...(forecast.length
        ? [{
            label: 'Forecast',
            data: [...Array(series.length).fill(null), ...forecast.map((p) => p.predicted)],
            borderColor: '#f59e0b',
            borderDash: [6, 4],
            backgroundColor: 'rgba(245,158,11,0.1)',
            fill: false,
            tension: 0.3,
            pointRadius: 2,
          }]
        : []),
    ],
  };

  if (!cropId) return <div className="card text-center text-slate-500">Pick a crop above</div>;
  if (!series.length) return <div className="card text-center text-slate-500">No data yet</div>;

  return (
    <div className="card">
      <Line data={data} options={{
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: forecast.length > 0 } },
        scales: { y: { beginAtZero: false } },
      }} height={300} />
    </div>
  );
}
