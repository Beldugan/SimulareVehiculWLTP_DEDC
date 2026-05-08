import {
  ComposedChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';

const TICK_STYLE = { fill: '#94a3b8', fontSize: 11 };
const GRID_STYLE = { stroke: 'rgba(148,163,184,0.08)' };

export default function ChartPowerTorque({ resultA, resultB }) {
  const step = Math.max(1, Math.floor(resultA.steps.length / 400));
  const data = resultA.steps
    .filter((_, i) => i % step === 0)
    .map((sA, i) => {
      const sB = resultB.steps[i * step];
      return {
        t: sA.t,
        PA: +(sA.P_motor / 1000).toFixed(2),
        TA: +sA.T_motor.toFixed(1),
        PB: sB ? +(sB.P_motor / 1000).toFixed(2) : null,
        TB: sB ? +sB.T_motor.toFixed(1) : null,
      };
    });

  return (
    <div id="chart-power" className="bg-slate-900 border border-slate-800 rounded-xl p-5">
      <h3 className="text-slate-300 text-sm font-semibold uppercase tracking-wider mb-4">
        Putere și cuplu motor
      </h3>
      <ResponsiveContainer width="100%" height={220}>
        <ComposedChart data={data}>
          <CartesianGrid strokeDasharray="3 3" {...GRID_STYLE} />
          <XAxis dataKey="t" tick={TICK_STYLE} label={{ value: 't [s]', position: 'insideBottomRight', offset: -5, fill: '#64748b', fontSize: 11 }} />
          <YAxis yAxisId="P" tick={TICK_STYLE} label={{ value: 'P [kW]', angle: -90, position: 'insideLeft', fill: '#64748b', fontSize: 11 }} />
          <YAxis yAxisId="T" orientation="right" tick={TICK_STYLE} label={{ value: 'T [Nm]', angle: 90, position: 'insideRight', fill: '#64748b', fontSize: 11 }} />
          <Tooltip
            contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8, fontSize: 12 }}
            labelStyle={{ color: '#94a3b8' }}
          />
          <Legend wrapperStyle={{ fontSize: 12, color: '#94a3b8' }} />
          <Line yAxisId="P" type="monotone" dataKey="PA" name={`P — ${resultA.vehicle.name} [kW]`} stroke="#f59e0b" strokeWidth={1.5} dot={false} />
          <Line yAxisId="T" type="monotone" dataKey="TA" name={`T — ${resultA.vehicle.name} [Nm]`} stroke="#fb923c" strokeWidth={1.2} dot={false} strokeDasharray="3 2" />
          <Line yAxisId="P" type="monotone" dataKey="PB" name={`P — ${resultB.vehicle.name} [kW]`} stroke="#22d3ee" strokeWidth={1.5} dot={false} />
          <Line yAxisId="T" type="monotone" dataKey="TB" name={`T — ${resultB.vehicle.name} [Nm]`} stroke="#34d399" strokeWidth={1.2} dot={false} strokeDasharray="3 2" />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
