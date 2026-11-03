/** A shared three-band light ramp keeps the world and its landmarks visually consistent. */
export function createCelRamp(THREE: typeof import("three")) {
  const ramp = new THREE.DataTexture(new Uint8Array([
    96, 96, 96, 255,
    178, 178, 178, 255,
    255, 255, 255, 255,
  ]), 3, 1, THREE.RGBAFormat);
  ramp.minFilter = THREE.NearestFilter;
  ramp.magFilter = THREE.NearestFilter;
  ramp.generateMipmaps = false;
  ramp.needsUpdate = true;
  return ramp;
}
