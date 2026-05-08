import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export async function exportPDF(results, cycleName) {
  const { resultA, resultB } = results;
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const W = 210, marginL = 15, lineH = 7;
  let y = 20;

  const addLine = (text, size = 10, bold = false, color = [30, 30, 30]) => {
    pdf.setFontSize(size);
    pdf.setFont('helvetica', bold ? 'bold' : 'normal');
    pdf.setTextColor(...color);
    pdf.text(text, marginL, y);
    y += lineH;
  };

  const addSection = (title) => {
    if (y > 260) { pdf.addPage(); y = 20; }
    y += 3;
    pdf.setFillColor(30, 41, 59);
    pdf.rect(marginL, y - 5, W - 2 * marginL, 8, 'F');
    pdf.setFontSize(11);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(251, 191, 36);
    pdf.text(title, marginL + 3, y);
    y += lineH;
    pdf.setTextColor(30, 30, 30);
  };

  // Pagina 1 — Header
  pdf.setFillColor(2, 6, 23);
  pdf.rect(0, 0, W, 40, 'F');
  pdf.setFontSize(16);
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(251, 191, 36);
  pdf.text('SimVeh — Simulare Dinamica Longitudinala', marginL, 18);
  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(148, 163, 184);
  pdf.text(`Ciclu: ${cycleName}  |  Data: ${new Date().toLocaleDateString('ro-RO')}`, marginL, 26);
  pdf.text('Master Ingineria Vehiculelor Moderne | Universitatea Ovidius Constanta', marginL, 33);
  y = 50;

  // Parametrii vehiculelor
  addSection('Parametrii Vehiculelor');
  [resultA, resultB].forEach((res, idx) => {
    const v = res.vehicle;
    addLine(`${idx === 0 ? 'Vehicul A' : 'Vehicul B'}: ${v.name}`, 10, true);
    addLine(`  Tip: ${v.type}  |  Masa: ${v.mass} kg  |  Incarcatura: ${v.payload} kg`);
    addLine(`  Cx: ${v.dragCoeff}  |  A frontala: ${v.frontalArea} m²  |  f rulare: ${v.rollResCoeff}`);
    if (v.type === 'ICE' && v.ice) {
      addLine(`  Motor: ${v.ice.fuelType === 'diesel' ? 'Diesel' : 'Benzina'} ${v.ice.displacement}L, ${v.ice.maxPower} kW, ${v.ice.maxTorque} Nm`);
      addLine(`  Rezervor: ${v.ice.fuelTankCapacity} L`);
    } else if (v.bev) {
      addLine(`  Baterie: ${v.bev.batteryCapacity} kWh  |  Motor: ${v.bev.motorMaxPower} kW`);
    }
    y += 3;
  });

  // Rezultate sumar
  addSection('Rezultate Sumar');
  const sumHeaders = ['Parametru', 'Vehicul A', 'Vehicul B'];
  const colW = [80, 45, 45];
  const colX = [marginL, marginL + colW[0], marginL + colW[0] + colW[1]];

  const drawRow = (cells, bold = false, bg = null) => {
    if (y > 265) { pdf.addPage(); y = 20; }
    if (bg) { pdf.setFillColor(...bg); pdf.rect(marginL, y - 5, W - 2 * marginL, 7, 'F'); }
    cells.forEach((c, i) => {
      pdf.setFontSize(9);
      pdf.setFont('helvetica', bold ? 'bold' : 'normal');
      pdf.setTextColor(30, 30, 30);
      pdf.text(String(c), colX[i] + 1, y);
    });
    y += 6;
  };

  drawRow(sumHeaders, true, [200, 210, 230]);
  const sA = resultA.summary, sB = resultB.summary;
  const rows = [
    ['Distanta parcursa [km]', sA.distance_km.toFixed(2), sB.distance_km.toFixed(2)],
    ['Viteza medie [km/h]', sA.avgSpeed_kmh.toFixed(1), sB.avgSpeed_kmh.toFixed(1)],
    ['Viteza maxima [km/h]', sA.maxSpeed_kmh.toFixed(1), sB.maxSpeed_kmh.toFixed(1)],
  ];
  if (resultA.vehicle.type === 'ICE') {
    rows.push(['Consum mediu [L/100km]', sA.fuelAvg_L100km?.toFixed(2) ?? '-', sB.fuelAvg_L100km?.toFixed(2) ?? '-']);
    rows.push(['Consum total [L]', sA.fuelTotal_L?.toFixed(3) ?? '-', sB.fuelTotal_L?.toFixed(3) ?? '-']);
    rows.push(['Emisii CO2 [g/km]', sA.co2_gkm?.toFixed(1) ?? '-', sB.co2_gkm?.toFixed(1) ?? '-']);
    rows.push(['Autonomie estimata [km]', sA.range_km?.toFixed(0) ?? '-', sB.range_km?.toFixed(0) ?? '-']);
  }
  if (resultA.vehicle.type === 'BEV' || resultB.vehicle.type === 'BEV') {
    rows.push(['Consum mediu [kWh/100km]', sA.energyAvg_kWh100km?.toFixed(2) ?? '-', sB.energyAvg_kWh100km?.toFixed(2) ?? '-']);
    rows.push(['Consum total [kWh]', sA.energyTotal_kWh?.toFixed(3) ?? '-', sB.energyTotal_kWh?.toFixed(3) ?? '-']);
    rows.push(['SOC final [%]', sA.socFinal_percent?.toFixed(1) ?? '-', sB.socFinal_percent?.toFixed(1) ?? '-']);
    rows.push(['Autonomie estimata [km]', sA.rangeBev_km?.toFixed(0) ?? '-', sB.rangeBev_km?.toFixed(0) ?? '-']);
  }
  rows.push(['Energie livrata la roata [MJ]', sA.energyDelivered_MJ.toFixed(3), sB.energyDelivered_MJ.toFixed(3)]);
  rows.push(['Energie recuperata [MJ]', sA.energyRecovered_MJ.toFixed(3), sB.energyRecovered_MJ.toFixed(3)]);
  rows.forEach((r, i) => drawRow(r, false, i % 2 === 0 ? [245, 245, 250] : null));

  // Capturi grafice
  const chartIds = ['chart-velocity', 'chart-consumption', 'chart-power'];
  for (const id of chartIds) {
    const el = document.getElementById(id);
    if (!el) continue;
    if (y > 200) { pdf.addPage(); y = 20; }
    try {
      const canvas = await html2canvas(el, { backgroundColor: '#0f172a', scale: 1.5 });
      const imgData = canvas.toDataURL('image/png');
      const imgW = W - 2 * marginL;
      const imgH = (canvas.height / canvas.width) * imgW;
      if (y + imgH > 280) { pdf.addPage(); y = 20; }
      pdf.addImage(imgData, 'PNG', marginL, y, imgW, imgH);
      y += imgH + 5;
    } catch (_) {}
  }

  // Footer pe toate paginile
  const totalPages = pdf.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    pdf.setPage(p);
    pdf.setFontSize(8);
    pdf.setTextColor(100, 100, 100);
    pdf.text(
      `Generat de SimVeh v1.0 | Ing. A. M. Beldugan | Master IVM | Universitatea Ovidius Constanta | Pagina ${p}/${totalPages}`,
      marginL, 292
    );
  }

  pdf.save(`SimVeh_Raport_${cycleName}_${new Date().toISOString().slice(0, 10)}.pdf`);
}
