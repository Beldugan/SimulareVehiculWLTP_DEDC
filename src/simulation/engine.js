import { g, DT, FUEL_DENSITY, CO2_FACTOR } from '../physics/constants.js';
import { calcFRulare, calcFAer, calcFPanta, calcFIner, calcDelta } from '../physics/resistances.js';
import { calcFTractiune, calcPRoata, calcTMotor, calcNMotor, selectGear } from '../physics/traction.js';
import { calcConsumICE } from '../physics/ice.js';
import { calcConsuBEV } from '../physics/ev.js';

export function simulate(vehicle, cycleProfile) {
  const steps = [];
  const mTotal = vehicle.mass + vehicle.payload;
  const alpha = Math.atan(vehicle.roadGrade / 100);

  let fuelCum = 0;
  let socEnergy = vehicle.type === 'BEV' ? vehicle.bev.batteryCapacity : 0;
  let energyDelivered_J = 0;
  let energyRecovered_J = 0;

  for (let i = 0; i < cycleProfile.length; i++) {
    const v_i = cycleProfile[i];
    const v_prev = i === 0 ? 0 : cycleProfile[i - 1];
    const a_i = (v_i - v_prev) / DT;

    // 1. Rezistente
    const F_rul   = calcFRulare(vehicle.rollResCoeff, mTotal, alpha);
    const F_aer   = calcFAer(vehicle.dragCoeff, vehicle.frontalArea, v_i);
    const F_panta = calcFPanta(mTotal, alpha);

    let gear = 1;
    let iTotal;
    let delta;

    if (vehicle.type === 'ICE') {
      gear = selectGear(v_i, vehicle);
      iTotal = vehicle.finalDriveRatio * vehicle.gearRatios[gear - 1];
      delta = calcDelta(iTotal, false);
    } else {
      iTotal = vehicle.finalDriveRatio * vehicle.gearRatios[0];
      delta = calcDelta(iTotal, true);
      gear = 1;
    }

    const F_iner  = calcFIner(delta, mTotal, a_i);
    const F_tract = calcFTractiune(F_rul, F_aer, F_panta, F_iner);
    const P_roata = calcPRoata(F_tract, v_i);

    let P_motor = 0, T_motor = 0, n_motor = 0, fuelRate = 0, pRegen = 0;

    if (vehicle.type === 'ICE') {
      const { ice } = vehicle;
      if (v_i < 0.1) {
        // Ralanti
        fuelRate = ice.idleConsumption;
        n_motor = ice.nIdle;
        P_motor = 0; T_motor = 0;
      } else if (P_roata >= 0) {
        P_motor = P_roata / vehicle.transmissionEff;
        n_motor = Math.max(
          calcNMotor(v_i, iTotal, vehicle.wheelRadius),
          ice.nIdle
        );
        T_motor = calcTMotor(P_motor, n_motor);
        fuelRate = calcConsumICE(P_motor, n_motor, T_motor, ice.maxTorque, ice.fuelType, ice.idleConsumption);
      } else {
        // Franare motor
        fuelRate = ice.idleConsumption * 0.4;
        n_motor = Math.max(calcNMotor(v_i, iTotal, vehicle.wheelRadius), ice.nIdle);
        P_motor = 0; T_motor = 0;
      }
      fuelCum += fuelRate * (DT / 3600);

    } else {
      // BEV
      const { bev } = vehicle;
      const { pElectric, pRegen: pr } = calcConsuBEV(P_roata, bev, vehicle.transmissionEff);
      pRegen = pr;
      socEnergy -= pElectric * DT / 3600 / 1000;
      socEnergy = Math.max(0, Math.min(socEnergy, bev.batteryCapacity));
      P_motor = pElectric;
      n_motor = calcNMotor(v_i, iTotal, vehicle.wheelRadius);
      T_motor = calcTMotor(P_motor, Math.max(n_motor, 1));
      if (P_roata > 0) energyDelivered_J += P_roata * DT;
      if (pr > 0) energyRecovered_J += pr * DT;
    }

    if (P_roata > 0 && vehicle.type === 'ICE') energyDelivered_J += P_roata * DT;

    const socPercent = vehicle.type === 'BEV'
      ? (socEnergy / vehicle.bev.batteryCapacity) * 100
      : null;
    const energyCum_kWh = vehicle.type === 'BEV'
      ? vehicle.bev.batteryCapacity - socEnergy
      : null;

    steps.push({
      t: i,
      v: v_i,
      v_kmh: v_i * 3.6,
      a: a_i,
      F_rul, F_aer, F_panta, F_iner, F_tract,
      P_roata,
      P_motor,
      T_motor,
      n_motor,
      gear,
      fuelRate: vehicle.type === 'ICE' ? fuelRate : null,
      fuelCum: vehicle.type === 'ICE' ? fuelCum : null,
      socPercent,
      energyCum: energyCum_kWh,
      pRegen: vehicle.type === 'BEV' ? pRegen : null,
    });
  }

  const summary = computeSummary(steps, vehicle, fuelCum, socEnergy, energyDelivered_J, energyRecovered_J);
  return { vehicle, steps, summary };
}

function computeSummary(steps, vehicle, fuelCum, socEnergyFinal, energyDelivered_J, energyRecovered_J) {
  const distance_m = steps.reduce((s, st) => s + st.v * DT, 0);
  const distance_km = distance_m / 1000;
  const duration_s = steps.length;
  const movingSteps = steps.filter(s => s.v > 0.1);
  const avgSpeed_kmh = movingSteps.length
    ? movingSteps.reduce((s, st) => s + st.v_kmh, 0) / movingSteps.length
    : 0;
  const maxSpeed_kmh = Math.max(...steps.map(s => s.v_kmh));
  const energyDelivered_MJ = energyDelivered_J / 1e6;
  const energyRecovered_MJ = energyRecovered_J / 1e6;

  const base = { distance_km, duration_s, avgSpeed_kmh, maxSpeed_kmh, energyDelivered_MJ, energyRecovered_MJ };

  if (vehicle.type === 'ICE') {
    const { ice } = vehicle;
    const fuelTotal_L = fuelCum;
    const fuelAvg_L100km = distance_km > 0 ? (fuelTotal_L / distance_km) * 100 : 0;
    const density = FUEL_DENSITY[ice.fuelType];
    const co2Factor = CO2_FACTOR[ice.fuelType];
    const co2_gkm = distance_km > 0 ? (fuelTotal_L * density * co2Factor * 1000) / distance_km : 0;
    const range_km = fuelAvg_L100km > 0 ? (ice.fuelTankCapacity / fuelAvg_L100km) * 100 : 0;
    return { ...base, fuelTotal_L, fuelAvg_L100km, co2_gkm, range_km };
  } else {
    const { bev } = vehicle;
    const energyTotal_kWh = bev.batteryCapacity - socEnergyFinal;
    const energyAvg_kWh100km = distance_km > 0 ? (energyTotal_kWh / distance_km) * 100 : 0;
    const socFinal_percent = (socEnergyFinal / bev.batteryCapacity) * 100;
    const rangeBev_km = energyAvg_kWh100km > 0 ? (bev.batteryCapacity / energyAvg_kWh100km) * 100 : 0;
    return { ...base, energyTotal_kWh, energyAvg_kWh100km, socFinal_percent, rangeBev_km };
  }
}
