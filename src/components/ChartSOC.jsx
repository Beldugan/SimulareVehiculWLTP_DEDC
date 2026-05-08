import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';

const TICK_STYLE = { fill: '#94a3b8', fontSize: 11 };
const GRID_STYLE = { stroke: 'rgba(148,163,184,0.08)' };

export default function ChartSOC({ resultA, resultB }) {
  const hasSocA = resultA.vehicle.type === 'BEV';
  const hasSocB = resultB.vehicle.type === 'BEV';
  if (!hasSocA && !hasSocB) return null;

  const step = Math.max(1, Math.floor(resultA.steps.length / 500));
  const data = resultA.steps
    .filter((_, i) => i % step === 0)
    .map((sA, i) => {
      const sB = resultB.steps[i * step];
      return {
        t: sA.t,
        socA: hasSocA && sA.socPercent != null ? +sA.socPercent.toFixed(1) : null,
        socB: hasSocB && sB?.socPercent != null ? +sB.socPercent.toFixed(1) : null,
      };
    });

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
      <h3 className="text-slate-300 text-sm font-semibold uppercase tracking-wider mb-4">
        State of Charge (SOC) baterie
      </h3>
      <ResponsiveContainer width="100%" height={200}>
        <AreaChart data={data}>
          <CartesianGrid strokeDasharray="3 3" {...GRID_STYLE} />
          <XAxis dataKey="t" tick={TICK_STYLE} label={{ value: 't [s]', position: 'insideBottomRight', offset: -5, fill: '#64748b', fontSize: 11 }} />
          <YAxis domain={[0, 100]} tick={TICK_STYLE} label={{ value: 'SOC [%]', angle: -90, position: 'insideLeft', fill: '#64748b', fontSize: 11 }} />
          <Tooltip
            contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8, fontSize: 12 }}
            labelStyle={{ color: '#94a3b8' }}
            formatter={(v) => [`${v} %`]}
          />
          <Legend wrapperStyle={{ fontSize: 12, color: '#94a3b8' }} />
          {hasSocA && (
            <Area type="monotone" dataKey="socA" name={resultA.vehicle.name} stroke="#22d3ee" fill="#22d3ee" fillOpacity={0.15} strokeWidth={2} dot={false} />
          )}
          {hasSocB && (
            <Area type="monotone" dataKey="socB" name={resultB.vehicle.name} stroke="#34d399" fill="#34d399" fillOpacity={0.15} strokeWidth={2} dot={false} />
          )}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
