export function calcConsuBEV(pRoata_W, bev, transmissionEff) {
  if (pRoata_W >= 0) {
    const pElectric = pRoata_W / (bev.motorEff * transmissionEff * bev.inverterEff);
    return { pElectric: pElectric + bev.auxPower, pRegen: 0 };
  } else {
    let pRegen = -pRoata_W * bev.regenEff * bev.motorEff * transmissionEff;
    pRegen = Math.min(pRegen, bev.regenMaxPower * 1000);
    const netPower = bev.auxPower - pRegen;
    return { pElectric: netPower, pRegen };
  }
}
