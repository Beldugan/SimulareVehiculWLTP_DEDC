import { g, RHO_AIR } from './constants.js';

export function calcFRulare(f, mTotal, alpha = 0) {
  return f * mTotal * g * Math.cos(alpha);
}

export function calcFAer(Cx, A, v) {
  return 0.5 * RHO_AIR * Cx * A * v * v;
}

export function calcFPanta(mTotal, alpha) {
  return mTotal * g * Math.sin(alpha);
}

export function calcFIner(delta, mTotal, a) {
  return delta * mTotal * a;
}

export function calcDelta(iTotal, isEV = false) {
  if (isEV) return 1.05;
  return 1.04 + 0.0025 * iTotal * iTotal;
}
