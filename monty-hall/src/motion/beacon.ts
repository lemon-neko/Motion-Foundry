// Absolute phase makes separate art treatments comparable at the same frame.
export function beaconPose(frame: number, step = 1, spread = 100) {
  const phase = (Math.floor(frame / step) * step * Math.PI) / 60;
  return {
    phase,
    reach: Math.cos(phase) * 620,
    aperture: spread * (0.48 + 0.33 * Math.sin(phase)),
    swell: Math.sin(phase) * 8,
  };
}
