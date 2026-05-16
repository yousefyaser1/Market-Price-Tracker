export default function FilterBar({ crops, markets, value, onChange }) {
  const set = (k, v) => onChange({ ...value, [k]: v });

  return (
    <div className="card flex flex-wrap gap-3 items-end">
      <div className="flex-1 min-w-[140px]">
        <label className="block text-xs text-slate-500 mb-1">Crop</label>
        <select className="input" value={value.crop ?? ''} onChange={(e) => set('crop', e.target.value)}>
          <option value="">All crops</option>
          {crops.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
        </select>
      </div>
      <div className="flex-1 min-w-[140px]">
        <label className="block text-xs text-slate-500 mb-1">Market</label>
        <select className="input" value={value.market ?? ''} onChange={(e) => set('market', e.target.value)}>
          <option value="">All markets</option>
          {markets.map((m) => (
            <option key={m._id} value={m._id}>{m.name} — {m.governorate}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-xs text-slate-500 mb-1">From</label>
        <input className="input" type="date"
               value={value.from ?? ''} onChange={(e) => set('from', e.target.value)} />
      </div>
      <div>
        <label className="block text-xs text-slate-500 mb-1">To</label>
        <input className="input" type="date"
               value={value.to ?? ''} onChange={(e) => set('to', e.target.value)} />
      </div>
      <button type="button" onClick={() => onChange({})} className="btn-ghost">Reset</button>
    </div>
  );
}
