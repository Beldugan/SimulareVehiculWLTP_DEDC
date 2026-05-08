import { NEDC_SEGMENTS } from './nedc.js';
import { WLTP_CLASS3B_SEGMENTS } from './wltp.js';

function expandSegments(segments) {
  const profile = [];
  for (const seg of segments) {
    if (seg.type === 'idle') {
      for (let t = 0; t < seg.duration; t++) profile.push(0);
    } else if (seg.type === 'cruise') {
      const v_ms = seg.speed / 3.6;
      for (let t = 0; t < seg.duration; t++) profile.push(v_ms);
    } else {
      // accel sau decel — interpolare liniara
      const v0 = seg.from / 3.6;
      const v1 = seg.to / 3.6;
      for (let t = 0; t < seg.duration; t++) {
        const v = v0 + (v1 - v0) * (t / seg.duration);
        profile.push(v);
      }
    }
  }
  return profile;
}

function validateCycle(profile, name) {
  const dt = 1;
  let dist = 0, vMax = 0, vSum = 0;
  for (const v of profile) {
    dist += v * dt;
    if (v > vMax) vMax = v;
    vSum += v;
  }
  const dist_km = dist / 1000;
  const vMed_kmh = (vSum / profile.length) * 3.6;
  const vMax_kmh = vMax * 3.6;
  console.log(`[${name}] Durata: ${profile.length}s | Distanta: ${dist_km.toFixed(3)} km | vMed: ${vMed_kmh.toFixed(1)} km/h | vMax: ${vMax_kmh.toFixed(1)} km/h`);
  return { dist_km, vMed_kmh, vMax_kmh, duration: profile.length };
}

const wltpProfile = expandSegments(WLTP_CLASS3B_SEGMENTS);
const nedcProfile = expandSegments(NEDC_SEGMENTS);

// Validare la initializare — rezultatele se vad in consola browser
validateCycle(wltpProfile, 'WLTP Class 3b');
validateCycle(nedcProfile, 'NEDC');

export function getCycle(name) {
  switch (name) {
    case 'WLTP': return {
      name: 'WLTP Class 3b',
      profile: wltpProfile,
      stats: validateCycle(wltpProfile, 'WLTP'),
    };
    case 'NEDC': return {
      name: 'NEDC',
      profile: nedcProfile,
      stats: validateCycle(nedcProfile, 'NEDC'),
    };
    default: throw new Error(`Ciclu necunoscut: ${name}`);
  }
}

export { wltpProfile, nedcProfile };
