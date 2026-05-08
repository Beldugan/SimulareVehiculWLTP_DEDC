import { useState, useCallback } from 'react';
import { Gauge } from 'lucide-react';
import { PRESETS } from './data/presets.js';
import { getCycle } from './cycles/index.js';
import { simulate } from './simulation/engine.js';
import VehicleParamsPanel from './components/VehicleParamsPanel.jsx';
import CycleSelector from './components/CycleSelector.jsx';
import ResultsDashboard from './components/ResultsDashboard.jsx';

function Header() {
  return (
    <header className="bg-slate-950 border-b border-slate-800 sticky top-0 z-10 backdrop-blur">
      <div className="max-w-7xl mx-auto px-6 py-3 flex items-center gap-3">
        <Gauge size={24} className="text-amber-400" />
        <div>
          <h1 className="text-amber-400 font-bold text-base leading-none tracking-wide">SimVeh</h1>
          <p className="text-slate-500 text-xs">Simulare Dinamică Longitudinală · Master IVM · Univ. Ovidius Constanța</p>
        </div>
        <div className="ml-auto text-xs text-slate-600 text-right hidden md:block">
          Ing. Adrian Mircea Beldugan · Mai 2026
        </div>
      </div>
    </header>
  );
}

export default function App() {
  const [vehicleA, setVehicleA] = useState(() => structuredClone(PRESETS.golfTdi));
  const [vehicleB, setVehicleB] = useState(() => structuredClone(PRESETS.teslaModel3));
  const [cycleName, setCycleName] = useState('WLTP');
  const [results, setResults] = useState(null);
  const [running, setRunning] = useState(false);

  const runSimulation = useCallback(() => {
    setRunning(true);
    // setTimeout permite re-render-ul butonului inainte de calcul
    setTimeout(() => {
      try {
        const cycle = getCycle(cycleName);
        const resultA = simulate(vehicleA, cycle.profile);
        const resultB = simulate(vehicleB, cycle.profile);
        setResults({ cycleName: cycle.name, resultA, resultB });
      } catch (e) {
        console.error('Eroare simulare:', e);
      } finally {
        setRunning(false);
      }
    }, 50);
  }, [vehicleA, vehicleB, cycleName]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Header />
      <main className="max-w-7xl mx-auto px-4 md:px-6 py-8 space-y-6">

        {/* Panouri vehicule */}
        <section className="grid md:grid-cols-2 gap-6">
          <VehicleParamsPanel label="Vehicul A" value={vehicleA} onChange={setVehicleA} />
          <VehicleParamsPanel label="Vehicul B" value={vehicleB} onChange={setVehicleB} />
        </section>

        {/* Selector ciclu + buton run */}
        <CycleSelector
          value={cycleName}
          onChange={setCycleName}
          onRun={runSimulation}
          running={running}
        />

        {/* Rezultate */}
        {results && <ResultsDashboard results={results} />}

        {!results && (
          <div className="text-center py-16 text-slate-700">
            <Gauge size={48} className="mx-auto mb-4 opacity-30" />
            <p className="text-sm">Configurează vehiculele și apasă <span className="text-amber-500">RULEAZĂ SIMULAREA</span></p>
          </div>
        )}
      </main>

      <footer className="border-t border-slate-800 mt-12 py-6 text-center text-xs text-slate-700">
        SimVeh v1.0 · Ing. A. M. Beldugan · Master Ingineria Vehiculelor Moderne · Universitatea Ovidius Constanța · 2026
      </footer>
    </div>
  );
}
