import { BSFC_DIESEL_MAP, BSFC_PETROL_MAP } from '../data/bsfcMap.js';
import { FUEL_DENSITY } from './constants.js';

function bilinearInterp(map, n_rpm, T_pct) {
  const { nPoints, tPoints, values } = map;

  let ni = 0;
  for (let i = 0; i < nPoints.length - 1; i++) {
    if (n_rpm >= nPoints[i] && n_rpm <= nPoints[i + 1]) { ni = i; break; }
    if (n_rpm > nPoints[nPoints.length - 1]) ni = nPoints.length - 2;
  }

  let ti = 0;
  for (let i = 0; i < tPoints.length - 1; i++) {
    if (T_pct >= tPoints[i] && T_pct <= tPoints[i + 1]) { ti = i; break; }
    if (T_pct > tPoints[tPoints.length - 1]) ti = tPoints.length - 2;
  }

  const n0 = nPoints[ni], n1 = nPoints[ni + 1];
  const t0 = tPoints[ti], t1 = tPoints[ti + 1];

  const dn = n1 - n0 || 1;
  const dt = t1 - t0 || 1;
  const fn = (n_rpm - n0) / dn;
  const ft = (T_pct - t0) / dt;

  const v00 = values[ni][ti];
  const v10 = values[ni + 1][ti];
  const v01 = values[ni][ti + 1];
  const v11 = values[ni + 1][ti + 1];

  return v00 * (1 - fn) * (1 - ft) + v10 * fn * (1 - ft) + v01 * (1 - fn) * ft + v11 * fn * ft;
}

export function lookupBSFC(n_rpm, T_percent, fuelType) {
  const map = fuelType === 'diesel' ? BSFC_DIESEL_MAP : BSFC_PETROL_MAP;
  const n_clamped = Math.min(Math.max(n_rpm, map.nPoints[0]), map.nPoints[map.nPoints.length - 1]);
  const T_clamped = Math.min(Math.max(T_percent, map.tPoints[0]), map.tPoints[map.tPoints.length - 1]);
  return bilinearInterp(map, n_clamped, T_clamped);
}

export function calcConsumICE(pMotor_W, nMotor_rpm, TMotor_Nm, maxTorque, fuelType, idleConsumption) {
  if (pMotor_W <= 0) return idleConsumption;
  const T_pct = Math.min((TMotor_Nm / maxTorque) * 100, 100);
  const bsfc = lookupBSFC(nMotor_rpm, T_pct, fuelType); // g/kWh
  const massRate_gh = bsfc * (pMotor_W / 1000); // g/h
  const density = FUEL_DENSITY[fuelType];
  return massRate_gh / 1000 / density; // L/h
}
