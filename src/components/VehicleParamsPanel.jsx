import { useState } from 'react';
import { PRESETS, PRESET_LIST } from '../data/presets.js';

const FIELD_DEFS_GENERAL = [
  { key: 'mass',          label: 'Masă totală',         unit: 'kg',   min: 500,   max: 5000, step: 10 },
  { key: 'payload',       label: 'Încărcătură',          unit: 'kg',   min: 0,     max: 500,  step: 5  },
  { key: 'frontalArea',   label: 'Arie frontală',        unit: 'm²',   min: 1.5,   max: 4.0,  step: 0.01 },
  { key: 'dragCoeff',     label: 'Coef. aerodinamic Cx', unit: '-',    min: 0.15,  max: 0.7,  step: 0.01 },
  { key: 'rollResCoeff',  label: 'Coef. rulare f',       unit: '-',    min: 0.006, max: 0.03, step: 0.001 },
  { key: 'wheelRadius',   label: 'Raza roții',           unit: 'm',    min: 0.25,  max: 0.45, step: 0.001 },
  { key: 'roadGrade',     label: 'Pantă drum',           unit: '%',    min: -20,   max: 20,   step: 0.5  },
];

const FIELD_DEFS_TRANS = [
  { key: 'transmissionEff',  label: 'Randament transmisie', unit: '-', min: 0.7, max: 1.0, step: 0.01 },
  { key: 'finalDriveRatio',  label: 'Raport diferențial',   unit: '-', min: 2.0, max: 6.0, step: 0.01 },
];

const FIELD_DEFS_ICE = [
  { key: 'ice.displacement',    label: 'Cilindree',          unit: 'L',   min: 0.5, max: 8.0, step: 0.1 },
  { key: 'ice.maxPower',        label: 'Putere max',         unit: 'kW',  min: 30,  max: 500, step: 5 },
  { key: 'ice.maxTorque',       label: 'Cuplu max',          unit: 'Nm',  min: 50,  max: 1000, step: 10 },
  { key: 'ice.nMaxPower',       label: 'Tur. putere max',    unit: 'rpm', min: 3000, max: 8000, step: 100 },
  { key: 'ice.nMaxTorque',      label: 'Tur. cuplu max',     unit: 'rpm', min: 1000, max: 5000, step: 100 },
  { key: 'ice.nIdle',           label: 'Turație ralanti',    unit: 'rpm', min: 500,  max: 1200, step: 50 },
  { key: 'ice.fuelTankCapacity',label: 'Capacit. rezervor',  unit: 'L',   min: 20,   max: 120,  step: 5 },
  { key: 'ice.idleConsumption', label: 'Consum ralanti',     unit: 'L/h', min: 0.2,  max: 2.0,  step: 0.1 },
];

const FIELD_DEFS_BEV = [
  { key: 'bev.batteryCapacity', label: 'Capacit. baterie',   unit: 'kWh', min: 20,  max: 200, step: 1 },
  { key: 'bev.motorMaxPower',   label: 'Putere motor',       unit: 'kW',  min: 30,  max: 500, step: 5 },
  { key: 'bev.motorMaxTorque',  label: 'Cuplu motor',        unit: 'Nm',  min: 50,  max: 1000, step: 10 },
  { key: 'bev.motorEff',        label: 'Randament motor',    unit: '-',   min: 0.7, max: 0.99, step: 0.01 },
  { key: 'bev.inverterEff',     label: 'Randament invertor', unit: '-',   min: 0.7, max: 0.99, step: 0.01 },
  { key: 'bev.regenEff',        label: 'Randament regen.',   unit: '-',   min: 0.3, max: 0.9,  step: 0.05 },
  { key: 'bev.regenMaxPower',   label: 'Putere max regen.',  unit: 'kW',  min: 10,  max: 200,  step: 5 },
  { key: 'bev.auxPower',        label: 'Consum auxiliar',    unit: 'W',   min: 0,   max: 3000, step: 50 },
];

function getNestedVal(obj, path) {
  return path.split('.').reduce((o, k) => o?.[k], obj);
}

function setNestedVal(obj, path, val) {
  const keys = path.split('.');
  const copy = structuredClone(obj);
  let cur = copy;
  for (let i = 0; i < keys.length - 1; i++) cur = cur[keys[i]];
  cur[keys[keys.length - 1]] = val;
  return copy;
}

function NumInput({ fieldKey, label, unit, min, max, step, vehicle, onChange }) {
  const val = getNestedVal(vehicle, fieldKey);
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs text-slate-400 uppercase tracking-wider">{label}</label>
      <div className="flex items-center gap-1">
        <input
          type="number"
          min={min} max={max} step={step}
          value={val ?? ''}
          onChange={e => {
            const n = parseFloat(e.target.value);
            if (!isNaN(n)) onChange(setNestedVal(vehicle, fieldKey, n));
          }}
          className="w-full bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-sm text-slate-100 font-mono focus:outline-none focus:border-amber-400 transition-colors"
        />
        <span className="text-xs text-slate-500 w-12 shrink-0">{unit}</span>
      </div>
    </div>
  );
}

export default function VehicleParamsPanel({ label, value, onChange }) {
  const [tab, setTab] = useState('general');
  const [presetKey, setPresetKey] = useState('');

  const tabs = [
    { id: 'general', label: 'General' },
    { id: 'trans',   label: 'Transmisie' },
    { id: 'motor',   label: value.type === 'ICE' ? 'Motor ICE' : 'Baterie/Motor' },
  ];

  const handlePreset = (key) => {
    setPresetKey(key);
    if (key && PRESETS[key]) onChange(structuredClone(PRESETS[key]));
  };

  const handleGearRatio = (idx, val) => {
    const newRatios = [...value.gearRatios];
    newRatios[idx] = parseFloat(val) || 0;
    onChange({ ...value, gearRatios: newRatios });
  };

  const handleFuelType = (ft) => {
    onChange(setNestedVal(value, 'ice.fuelType', ft));
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-amber-400 font-bold text-lg tracking-wide">{label}</h2>
        <span className={`text-xs px-2 py-0.5 rounded font-mono font-bold ${value.type === 'ICE' ? 'bg-orange-900/50 text-orange-300' : 'bg-cyan-900/50 text-cyan-300'}`}>
          {value.type}
        </span>
      </div>

      {/* Preset selector */}
      <div className="flex gap-2">
        <select
          value={presetKey}
          onChange={e => handlePreset(e.target.value)}
          className="flex-1 bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-sm text-slate-200 focus:outline-none focus:border-amber-400"
        >
          <option value="">— Selectează preset —</option>
          {PRESET_LIST.map(p => (
            <option key={p.key} value={p.key}>{p.label}</option>
          ))}
        </select>
        <button
          onClick={() => { const k = PRESET_LIST.find(p => PRESETS[p.key]?.name === value.name)?.key; if (k) handlePreset(k); }}
          className="text-xs px-3 py-1.5 bg-slate-800 border border-slate-700 rounded text-slate-400 hover:border-amber-400 hover:text-amber-400 transition-colors"
        >
          Reset
        </button>
      </div>

      {/* Numele vehiculului */}
      <div>
        <label className="text-xs text-slate-400 uppercase tracking-wider">Nume vehicul</label>
        <input
          type="text"
          value={value.name}
          onChange={e => onChange({ ...value, name: e.target.value })}
          className="mt-1 w-full bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-sm text-slate-100 focus:outline-none focus:border-amber-400"
        />
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-800">
        {tabs.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-3 py-1.5 text-xs font-medium transition-colors ${tab === t.id ? 'text-amber-400 border-b-2 border-amber-400' : 'text-slate-500 hover:text-slate-300'}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="grid grid-cols-2 gap-3">
        {tab === 'general' && FIELD_DEFS_GENERAL.map(f => (
          <NumInput key={f.key} {...f} fieldKey={f.key} vehicle={value} onChange={onChange} />
        ))}

        {tab === 'trans' && (
          <>
            {FIELD_DEFS_TRANS.map(f => (
              <NumInput key={f.key} {...f} fieldKey={f.key} vehicle={value} onChange={onChange} />
            ))}
            <div className="col-span-2">
              <label className="text-xs text-slate-400 uppercase tracking-wider">Rapoarte cutie viteze</label>
              <div className="mt-1 flex flex-wrap gap-2">
                {value.gearRatios.map((r, i) => (
                  <div key={i} className="flex flex-col items-center gap-0.5">
                    <span className="text-xs text-slate-500">T{i + 1}</span>
                    <input
                      type="number" min={0.1} max={6} step={0.01} value={r}
                      onChange={e => handleGearRatio(i, e.target.value)}
                      className="w-16 bg-slate-800 border border-slate-700 rounded px-1 py-1 text-xs text-slate-100 font-mono text-center focus:outline-none focus:border-amber-400"
                    />
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {tab === 'motor' && value.type === 'ICE' && (
          <>
            <div className="col-span-2">
              <label className="text-xs text-slate-400 uppercase tracking-wider">Tip combustibil</label>
              <div className="mt-1 flex gap-3">
                {['diesel', 'petrol'].map(ft => (
                  <button
                    key={ft}
                    onClick={() => handleFuelType(ft)}
                    className={`px-4 py-1.5 rounded text-sm font-medium transition-colors ${value.ice?.fuelType === ft ? 'bg-amber-500 text-slate-900' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
                  >
                    {ft === 'diesel' ? 'Diesel' : 'Benzină'}
                  </button>
                ))}
              </div>
            </div>
            {FIELD_DEFS_ICE.map(f => (
              <NumInput key={f.key} {...f} fieldKey={f.key} vehicle={value} onChange={onChange} />
            ))}
          </>
        )}

        {tab === 'motor' && value.type === 'BEV' && (
          <>
            {FIELD_DEFS_BEV.map(f => (
              <NumInput key={f.key} {...f} fieldKey={f.key} vehicle={value} onChange={onChange} />
            ))}
          </>
        )}
      </div>
    </div>
  );
}
