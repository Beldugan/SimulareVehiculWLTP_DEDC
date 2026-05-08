export function exportCSV(result, cycleName) {
  const { steps, vehicle } = result;
  const BOM = '﻿';

  const headers = [
    't [s]', 'v [km/h]', 'a [m/s²]',
    'F_rul [N]', 'F_aer [N]', 'F_panta [N]', 'F_iner [N]', 'F_tract [N]',
    'P_roata [W]', 'P_motor [W]', 'T_motor [Nm]', 'n_motor [rpm]', 'treapta',
    'consum_instant [L/h]', 'consum_cumulat [L]',
    'SOC [%]', 'energie_cumulata [kWh]',
  ].join(';');

  const rows = steps.map(s => [
    s.t, s.v_kmh.toFixed(2), s.a.toFixed(3),
    s.F_rul.toFixed(1), s.F_aer.toFixed(1), s.F_panta.toFixed(1), s.F_iner.toFixed(1), s.F_tract.toFixed(1),
    s.P_roata.toFixed(1), s.P_motor.toFixed(1), s.T_motor.toFixed(1), s.n_motor.toFixed(0), s.gear,
    s.fuelRate != null ? s.fuelRate.toFixed(4) : '',
    s.fuelCum != null ? s.fuelCum.toFixed(4) : '',
    s.socPercent != null ? s.socPercent.toFixed(2) : '',
    s.energyCum != null ? s.energyCum.toFixed(4) : '',
  ].join(';'));

  const csv = BOM + [headers, ...rows].join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `SimVeh_${vehicle.name.replace(/\s+/g, '_')}_${cycleName}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
