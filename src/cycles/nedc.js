// Profilul NEDC — segmente parametrice conform UN ECE R83
const NEDC_URBAN_SEGMENT = [
  { type: 'idle',   duration: 11 },
  { type: 'accel',  from: 0,  to: 15, duration: 4  },
  { type: 'cruise', speed: 15,         duration: 8  },
  { type: 'decel',  from: 15, to: 0,   duration: 5  },
  { type: 'idle',   duration: 21 },
  { type: 'accel',  from: 0,  to: 32, duration: 12 },
  { type: 'cruise', speed: 32,         duration: 24 },
  { type: 'decel',  from: 32, to: 10,  duration: 8  },
  { type: 'cruise', speed: 10,         duration: 13 },
  { type: 'decel',  from: 10, to: 0,   duration: 2  },
  { type: 'idle',   duration: 7  },
  { type: 'accel',  from: 0,  to: 50, duration: 26 },
  { type: 'cruise', speed: 50,         duration: 12 },
  { type: 'decel',  from: 50, to: 35,  duration: 8  },
  { type: 'cruise', speed: 35,         duration: 13 },
  { type: 'decel',  from: 35, to: 0,   duration: 12 },
  { type: 'idle',   duration: 7  },
];

const NEDC_EUDC = [
  { type: 'idle',   duration: 20 },
  { type: 'accel',  from: 0,   to: 70,  duration: 41 },
  { type: 'cruise', speed: 70,           duration: 50 },
  { type: 'decel',  from: 70,  to: 50,   duration: 8  },
  { type: 'cruise', speed: 50,           duration: 69 },
  { type: 'accel',  from: 50,  to: 70,   duration: 13 },
  { type: 'cruise', speed: 70,           duration: 50 },
  { type: 'accel',  from: 70,  to: 100,  duration: 35 },
  { type: 'cruise', speed: 100,          duration: 30 },
  { type: 'accel',  from: 100, to: 120,  duration: 20 },
  { type: 'cruise', speed: 120,          duration: 10 },
  { type: 'decel',  from: 120, to: 0,    duration: 34 },
  { type: 'idle',   duration: 20 },
];

export const NEDC_SEGMENTS = [
  ...NEDC_URBAN_SEGMENT, ...NEDC_URBAN_SEGMENT,
  ...NEDC_URBAN_SEGMENT, ...NEDC_URBAN_SEGMENT,
  ...NEDC_EUDC,
];
