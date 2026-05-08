import { useState } from 'react';
import { Download, FileText } from 'lucide-react';
import { exportCSV } from '../utils/exportCSV.js';
import { exportPDF } from '../utils/exportPDF.js';

export default function ExportButtons({ results }) {
  const [pdfLoading, setPdfLoading] = useState(false);

  const handleCSV_A = () => exportCSV(results.resultA, results.cycleName);
  const handleCSV_B = () => exportCSV(results.resultB, results.cycleName);

  const handlePDF = async () => {
    setPdfLoading(true);
    try {
      await exportPDF(results, results.cycleName);
    } finally {
      setPdfLoading(false);
    }
  };

  return (
    <div className="flex flex-wrap gap-3">
      <button
        onClick={handleCSV_A}
        className="flex items-center gap-2 px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-amber-300 hover:border-amber-400 hover:bg-amber-400/5 transition-all"
      >
        <Download size={16} />
        CSV — Vehicul A
      </button>
      <button
        onClick={handleCSV_B}
        className="flex items-center gap-2 px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-cyan-300 hover:border-cyan-400 hover:bg-cyan-400/5 transition-all"
      >
        <Download size={16} />
        CSV — Vehicul B
      </button>
      <button
        onClick={handlePDF}
        disabled={pdfLoading}
        className="flex items-center gap-2 px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-emerald-300 hover:border-emerald-400 hover:bg-emerald-400/5 transition-all disabled:opacity-50"
      >
        <FileText size={16} />
        {pdfLoading ? 'Generare PDF...' : 'Export PDF Raport'}
      </button>
    </div>
  );
}
