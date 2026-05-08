import {
  ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';

const TICK_STYLE = { fill: '#94a3b8', fontSize: 11 };
const GRID_STYLE = { stroke: 'rgba(148,163,184,0.08)' };

export default function ChartConsumption({ resultA, resultB }) {
  const isIceA = resultA.vehicle.type === 'ICE';
  const isIceB = resultB.vehicle.type === 'ICE';

  const step = Math.max(1, Math.floor(resultA.steps.length / 400));
  const data = resultA.steps
    .filter((_, i) => i % step === 0)
    .map((sA, i) => {
      const sB = resultB.steps[i * step];
      return {
        t: sA.t,
        consA: isIceA
          ? (sA.fuelRate != null ? +sA.fuelRate.toFixed(3) : 0)
          : (sA.P_motor != null ? +(sA.P_motor / 1000).toFixed(2) : 0),
        consB: sB
          ? (isIceB
            ? (sB.fuelRate != null ? +sB.fuelRate.toFixed(3) : 0)
            : (sB.P_motor != null ? +(sB.P_motor / 1000).toFixed(2) : 0))
          : null,
      };
    });

  const labelA = isIceA ? `${resultA.vehicle.name} [L/h]` : `${resultA.vehicle.name} [kW]`;
  const labelB = isIceB ? `${resultB.vehicle.name} [L/h]` : `${resultB.vehicle.name} [kW]`;
  const yLabel = isIceA ? 'L/h' : 'kW';

  return (
    <div id="chart-consumption" className="bg-slate-900 border border-slate-800 rounded-xl p-5">
      <h3 className="text-slate-300 text-sm font-semibold uppercase tracking-wider mb-4">
        Consum instantaneu
      </h3>
      <ResponsiveContainer width="100%" height={220}>
        <ComposedChart data={data}>
          <CartesianGrid strokeDasharray="3 3" {...GRID_STYLE} />
          <XAxis dataKey="t" tick={TICK_STYLE} label={{ value: 't [s]', position: 'insideBottomRight', offset: -5, fill: '#64748b', fontSize: 11 }} />
          <YAxis tick={TICK_STYLE} label={{ value: yLabel, angle: -90, position: 'insideLeft', fill: '#64748b', fontSize: 11 }} />
          <Tooltip
            contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8, fontSize: 12 }}
            labelStyle={{ color: '#94a3b8' }}
          />
          <Legend wrapperStyle={{ fontSize: 12, color: '#94a3b8' }} />
          <Bar dataKey="consA" name={labelA} fill="#f59e0b" fillOpacity={0.7} radius={[1, 1, 0, 0]} />
          <Line type="monotone" dataKey="consB" name={labelB} stroke="#22d3ee" strokeWidth={1.5} dot={false} />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
