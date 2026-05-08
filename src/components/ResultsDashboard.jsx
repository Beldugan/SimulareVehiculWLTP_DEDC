import { Fuel, Zap, Navigation, Leaf } from 'lucide-react';
import ChartVelocity from './ChartVelocity.jsx';
import ChartConsumption from './ChartConsumption.jsx';
import ChartPowerTorque from './ChartPowerTorque.jsx';
import ChartSOC from './ChartSOC.jsx';
import ComparisonTable from './ComparisonTable.jsx';
import ExportButtons from './ExportButtons.jsx';

function KpiCard({ label, value, unit, subValue, icon: Icon, color }) {
  return (
    <div className={`bg-slate-900 border rounded-xl p-4 flex flex-col gap-2 ${color === 'amber' ? 'border-amber-400/30' : color === 'cyan' ? 'border-cyan-400/30' : color === 'emerald' ? 'border-emerald-400/30' : 'border-slate-800'}`}>
      <div className="flex items-center gap-2">
        {Icon && <Icon size={14} className={`${color === 'amber' ? 'text-amber-400' : color === 'cyan' ? 'text-cyan-400' : color === 'emerald' ? 'text-emerald-400' : 'text-slate-400'}`} />}
        <span className="text-xs text-slate-500 uppercase tracking-wider">{label}</span>
      </div>
      <div className="flex items-baseline gap-1.5">
        <span className={`text-3xl font-mono tabular-nums font-bold leading-none ${color === 'amber' ? 'text-amber-300' : color === 'cyan' ? 'text-cyan-300' : color === 'emerald' ? 'text-emerald-300' : 'text-slate-200'}`}>
          {value}
        </span>
        <span className="text-sm text-slate-500">{unit}</span>
      </div>
      {subValue && <div className="text-xs text-slate-600">{subValue}</div>}
    </div>
  );
}

function VehicleKPIs({ result, colorTheme, label }) {
  const s = result.summary;
  const v = result.vehicle;
  const isICE = v.type === 'ICE';

  const cards = [
    {
      label: isICE ? 'Consum mediu' : 'Consum mediu',
      value: isICE ? (s.fuelAvg_L100km?.toFixed(2) ?? '—') : (s.energyAvg_kWh100km?.toFixed(2) ?? '—'),
      unit: isICE ? 'L/100km' : 'kWh/100km',
      subValue: isICE ? `Total: ${s.fuelTotal_L?.toFixed(2)} L` : `Total: ${s.energyTotal_kWh?.toFixed(2)} kWh`,
      icon: isICE ? Fuel : Zap,
      color: colorTheme,
    },
    {
      label: 'Autonomie estimată',
      value: isICE ? (s.range_km?.toFixed(0) ?? '—') : (s.rangeBev_km?.toFixed(0) ?? '—'),
      unit: 'km',
      subValue: isICE ? `Rezervor: ${v.ice?.fuelTankCapacity} L` : `Baterie: ${v.bev?.batteryCapacity} kWh`,
      icon: Navigation,
      color: colorTheme,
    },
    {
      label: isICE ? 'Emisii CO₂' : 'SOC final',
      value: isICE ? (s.co2_gkm?.toFixed(1) ?? '—') : (s.socFinal_percent?.toFixed(1) ?? '—'),
      unit: isICE ? 'g/km' : '%',
      subValue: isICE ? `${(s.co2_gkm * s.distance_km / 1000).toFixed(3)} kg total` : `${result.vehicle.bev?.batteryCapacity} kWh capacitate`,
      icon: isICE ? Leaf : Zap,
      color: isICE && s.co2_gkm > 120 ? 'rose' : 'emerald',
    },
  ];

  return (
    <div>
      <h3 className={`text-xs uppercase tracking-widest font-semibold mb-3 ${colorTheme === 'amber' ? 'text-amber-400' : 'text-cyan-400'}`}>
        {label}
      </h3>
      <div className="grid grid-cols-3 gap-3">
        {cards.map((c, i) => <KpiCard key={i} {...c} />)}
      </div>
    </div>
  );
}

export default function ResultsDashboard({ results }) {
  const { resultA, resultB, cycleName } = results;

  return (
    <div className="space-y-6">
      {/* KPI Banner */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-slate-200 font-bold text-base tracking-wide uppercase">
            Rezultate simulare — {cycleName}
          </h2>
          <div className="flex gap-3 text-xs text-slate-500">
            <span>A: {resultA.vehicle.type}</span>
            <span className="text-slate-700">|</span>
            <span>B: {resultB.vehicle.type}</span>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <VehicleKPIs result={resultA} colorTheme="amber" label={`Vehicul A — ${resultA.vehicle.name}`} />
          <VehicleKPIs result={resultB} colorTheme="cyan" label={`Vehicul B — ${resultB.vehicle.name}`} />
        </div>

        {/* Indicatori comuni */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-3 border-t border-slate-800">
          {[
            { label: 'Distanță parcursă', vA: `${resultA.summary.distance_km.toFixed(2)} km`, vB: `${resultB.summary.distance_km.toFixed(2)} km` },
            { label: 'Durată ciclu', vA: `${resultA.summary.duration_s} s`, vB: `${resultB.summary.duration_s} s` },
            { label: 'Viteză medie', vA: `${resultA.summary.avgSpeed_kmh.toFixed(1)} km/h`, vB: `${resultB.summary.avgSpeed_kmh.toFixed(1)} km/h` },
            { label: 'Viteză maximă', vA: `${resultA.summary.maxSpeed_kmh.toFixed(1)} km/h`, vB: `${resultB.summary.maxSpeed_kmh.toFixed(1)} km/h` },
          ].map((item, i) => (
            <div key={i} className="bg-slate-800/40 rounded-lg p-3">
              <div className="text-xs text-slate-500 mb-1">{item.label}</div>
              <div className="text-xs font-mono">
                <span className="text-amber-300">{item.vA}</span>
                <span className="text-slate-600 mx-1">·</span>
                <span className="text-cyan-300">{item.vB}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Grafice */}
      <ChartVelocity resultA={resultA} resultB={resultB} />

      <div className="grid md:grid-cols-2 gap-6">
        <ChartConsumption resultA={resultA} resultB={resultB} />
        <ChartPowerTorque resultA={resultA} resultB={resultB} />
      </div>

      <ChartSOC resultA={resultA} resultB={resultB} />

      {/* Tabel comparativ */}
      <ComparisonTable resultA={resultA} resultB={resultB} cycleName={cycleName} />

      {/* Export */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
        <h3 className="text-slate-300 text-sm font-semibold uppercase tracking-wider mb-4">Export date</h3>
        <ExportButtons results={results} />
      </div>
    </div>
  );
}
