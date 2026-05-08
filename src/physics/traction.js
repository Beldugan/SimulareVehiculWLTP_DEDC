export function calcFTractiune(fRul, fAer, fPanta, fIner) {
  return fRul + fAer + fPanta + fIner;
}

export function calcPRoata(fTract, v) {
  return fTract * v;
}

export function calcTMotor(pMotor_W, nMotor_rpm) {
  if (nMotor_rpm < 1) return 0;
  return (pMotor_W * 60) / (2 * Math.PI * nMotor_rpm);
}

export function calcNMotor(v_ms, iTotal, rRotii) {
  if (rRotii < 0.001) return 0;
  return (v_ms * iTotal * 60) / (2 * Math.PI * rRotii);
}

export function selectGear(v_ms, vehicle) {
  const v_kmh = v_ms * 3.6;
  const ng = vehicle.gearRatios.length;
  if (v_kmh < 1)   return 1;
  if (v_kmh < 20)  return Math.min(1, ng);
  if (v_kmh < 35)  return Math.min(2, ng);
  if (v_kmh < 55)  return Math.min(3, ng);
  if (v_kmh < 80)  return Math.min(4, ng);
  if (v_kmh < 110) return Math.min(5, ng);
  return ng;
}
