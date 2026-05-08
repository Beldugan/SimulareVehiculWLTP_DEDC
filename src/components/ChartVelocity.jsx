import {
  ComposedChart, Area, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';

const TICK_STYLE = { fill: '#94a3b8', fontSize: 11 };
const GRID_STYLE = { stroke: 'rgba(148,163,184,0.08)' };

export default function ChartVelocity({ resultA, resultB }) {
  const step = Math.max(1, Math.floor(resultA.steps.length / 500));
  const data = resultA.steps
    .filter((_, i) => i % step === 0)
    .map((s, i) => {
      const sB = resultB.steps[i * step];
      return {
        t: s.t,
        vA: +s.v_kmh.toFixed(1),
        vB: sB ? +sB.v_kmh.toFixed(1) : null,
      };
    });

  const isSame = resultA.steps === resultB.steps ||
    resultA.vehicle.name === resultB.vehicle.name;

  return (
    <div id="chart-velocity" className="bg-slate-900 border border-slate-800 rounded-xl p-5">
      <h3 className="text-slate-300 text-sm font-semibold uppercase tracking-wider mb-4">
        Profil de viteză — Ciclu de conducere
      </h3>
      <ResponsiveContainer width="100%" height={220}>
        <ComposedChart data={data}>
          <CartesianGrid strokeDasharray="3 3" {...GRID_STYLE} />
          <XAxis dataKey="t" tick={TICK_STYLE} label={{ value: 't [s]', position: 'insideBottomRight', offset: -5, fill: '#64748b', fontSize: 11 }} />
          <YAxis tick={TICK_STYLE} label={{ value: 'v [km/h]', angle: -90, position: 'insideLeft', fill: '#64748b', fontSize: 11 }} />
          <Tooltip
            contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8, fontSize: 12 }}
            labelStyle={{ color: '#94a3b8' }}
            formatter={(v, name) => [`${v} km/h`, name]}
          />
          <Legend wrapperStyle={{ fontSize: 12, color: '#94a3b8' }} />
          <Area type="monotone" dataKey="vA" name={resultA.vehicle.name} stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.1} strokeWidth={1.5} dot={false} />
          {!isSame && (
            <Line type="monotone" dataKey="vB" name={resultB.vehicle.name} stroke="#22d3ee" strokeWidth={1.5} dot={false} strokeDasharray="4 2" />
          )}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
