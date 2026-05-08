function Row({ label, valA, valB, unit, highlight }) {
  return (
    <tr className={highlight ? 'bg-slate-800/60' : ''}>
      <td className="py-2 px-3 text-sm text-slate-400">{label}</td>
      <td className="py-2 px-3 text-sm text-amber-300 font-mono tabular-nums text-right">{valA} <span className="text-slate-600 text-xs">{unit}</span></td>
      <td className="py-2 px-3 text-sm text-cyan-300 font-mono tabular-nums text-right">{valB} <span className="text-slate-600 text-xs">{unit}</span></td>
    </tr>
  );
}

export default function ComparisonTable({ resultA, resultB, cycleName }) {
  const sA = resultA.summary, sB = resultB.summary;
  const vA = resultA.vehicle, vB = resultB.vehicle;

  const rows = [
    { label: 'Ciclu simulat',           valA: cycleName, valB: cycleName, unit: '' },
    { label: 'Tip propulsie',           valA: vA.type,   valB: vB.type,   unit: '', h: true },
    { label: 'Distanță parcursă',       valA: sA.distance_km.toFixed(2), valB: sB.distance_km.toFixed(2), unit: 'km' },
    { label: 'Durată ciclu',            valA: sA.duration_s, valB: sB.duration_s, unit: 's' },
    { label: 'Viteză medie (în mers)',  valA: sA.avgSpeed_kmh.toFixed(1), valB: sB.avgSpeed_kmh.toFixed(1), unit: 'km/h', h: true },
    { label: 'Viteză maximă',           valA: sA.maxSpeed_kmh.toFixed(1), valB: sB.maxSpeed_kmh.toFixed(1), unit: 'km/h' },
    { label: 'Consum mediu (ICE)',       valA: sA.fuelAvg_L100km?.toFixed(2) ?? '—', valB: sB.fuelAvg_L100km?.toFixed(2) ?? '—', unit: 'L/100km', h: true },
    { label: 'Consum total (ICE)',       valA: sA.fuelTotal_L?.toFixed(3) ?? '—', valB: sB.fuelTotal_L?.toFixed(3) ?? '—', unit: 'L' },
    { label: 'Emisii CO₂ (ICE)',         valA: sA.co2_gkm?.toFixed(1) ?? '—', valB: sB.co2_gkm?.toFixed(1) ?? '—', unit: 'g/km', h: true },
    { label: 'Autonomie estimată (ICE)', valA: sA.range_km?.toFixed(0) ?? '—', valB: sB.range_km?.toFixed(0) ?? '—', unit: 'km' },
    { label: 'Consum mediu (BEV)',       valA: sA.energyAvg_kWh100km?.toFixed(2) ?? '—', valB: sB.energyAvg_kWh100km?.toFixed(2) ?? '—', unit: 'kWh/100km', h: true },
    { label: 'Consum total (BEV)',       valA: sA.energyTotal_kWh?.toFixed(3) ?? '—', valB: sB.energyTotal_kWh?.toFixed(3) ?? '—', unit: 'kWh' },
    { label: 'SOC final (BEV)',          valA: sA.socFinal_percent?.toFixed(1) ?? '—', valB: sB.socFinal_percent?.toFixed(1) ?? '—', unit: '%', h: true },
    { label: 'Autonomie estimată (BEV)', valA: sA.rangeBev_km?.toFixed(0) ?? '—', valB: sB.rangeBev_km?.toFixed(0) ?? '—', unit: 'km' },
    { label: 'Energie livrată la roată',valA: sA.energyDelivered_MJ.toFixed(3), valB: sB.energyDelivered_MJ.toFixed(3), unit: 'MJ', h: true },
    { label: 'Energie recuperată',       valA: sA.energyRecovered_MJ.toFixed(3), valB: sB.energyRecovered_MJ.toFixed(3), unit: 'MJ' },
  ];

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-800">
        <h3 className="text-slate-300 text-sm font-semibold uppercase tracking-wider">
          Tabel comparativ
        </h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-800">
              <th className="py-2 px-3 text-xs text-slate-500 text-left uppercase tracking-wider font-medium">Parametru</th>
              <th className="py-2 px-3 text-xs text-amber-500 text-right uppercase tracking-wider font-medium">Vehicul A — {vA.name}</th>
              <th className="py-2 px-3 text-xs text-cyan-500 text-right uppercase tracking-wider font-medium">Vehicul B — {vB.name}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/50">
            {rows.map((r, i) => (
              <Row key={i} label={r.label} valA={r.valA} valB={r.valB} unit={r.unit} highlight={r.h} />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
