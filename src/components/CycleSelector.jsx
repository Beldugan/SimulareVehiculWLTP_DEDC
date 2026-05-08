import { AreaChart, Area, ResponsiveContainer, XAxis, YAxis } from 'recharts';
import { Play } from 'lucide-react';
import { wltpProfile, nedcProfile } from '../cycles/index.js';

const CYCLE_OPTS = [
  {
    id: 'WLTP',
    label: 'WLTP Class 3b',
    desc: '1800 s · 23.26 km · v_max 131 km/h · v_med 46.5 km/h',
    profile: wltpProfile,
    color: '#f59e0b',
  },
  {
    id: 'NEDC',
    label: 'NEDC',
    desc: '1180 s · 11.01 km · v_max 120 km/h · v_med 33.6 km/h',
    profile: nedcProfile,
    color: '#22d3ee',
  },
];

function MiniChart({ profile, color }) {
  const step = Math.max(1, Math.floor(profile.length / 200));
  const data = profile
    .filter((_, i) => i % step === 0)
    .map((v, i) => ({ t: i * step, v: v * 3.6 }));
  return (
    <ResponsiveContainer width="100%" height={60}>
      <AreaChart data={data} margin={{ top: 2, right: 0, bottom: 0, left: 0 }}>
        <XAxis hide />
        <YAxis hide domain={[0, 140]} />
        <Area type="monotone" dataKey="v" stroke={color} fill={color} fillOpacity={0.15} strokeWidth={1.5} dot={false} />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export default function CycleSelector({ value, onChange, onRun, running }) {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
      <h2 className="text-slate-300 font-semibold text-sm uppercase tracking-widest mb-4">
        Ciclu de conducere
      </h2>
      <div className="grid md:grid-cols-2 gap-4 mb-5">
        {CYCLE_OPTS.map(opt => (
          <button
            key={opt.id}
            onClick={() => onChange(opt.id)}
            className={`text-left rounded-lg border p-4 transition-all ${
              value === opt.id
                ? 'border-amber-400 bg-amber-400/5'
                : 'border-slate-700 bg-slate-800/50 hover:border-slate-600'
            }`}
          >
            <div className="flex items-center gap-2 mb-2">
              <div className={`w-3 h-3 rounded-full border-2 flex-shrink-0 ${value === opt.id ? 'border-amber-400 bg-amber-400' : 'border-slate-600'}`} />
              <span className={`font-bold text-sm ${value === opt.id ? 'text-amber-400' : 'text-slate-300'}`}>
                {opt.label}
              </span>
            </div>
            <p className="text-xs text-slate-500 mb-3">{opt.desc}</p>
            <MiniChart profile={opt.profile} color={opt.color} />
          </button>
        ))}
      </div>

      <button
        onClick={onRun}
        disabled={running}
        className={`w-full flex items-center justify-center gap-3 py-4 rounded-xl font-bold text-lg transition-all ${
          running
            ? 'bg-slate-700 text-slate-500 cursor-not-allowed'
            : 'bg-amber-400 hover:bg-amber-300 text-slate-900 active:scale-[0.98]'
        }`}
      >
        <Play size={22} />
        {running ? 'Simulare în curs...' : 'RULEAZĂ SIMULAREA'}
      </button>
    </div>
  );
}
