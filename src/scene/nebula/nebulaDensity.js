export const fieldSize = [192, 160, 128];
export const fieldExtent = [1.93, 1.63, 1.19];

export function makeNoiseLattice() {
  const voxels = new Uint8Array(32 ** 3);
  let state = 391847;
  for (let i = 0; i < voxels.length; i++) {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    voxels[i] = state >>> 24;
  }
  return voxels;
}

export const dustDetailSize = 256;

function* densitySlices(detail) {
  // Mirroring preserves continuity at the tile border. Two oblique
  // directions and the preceding 3D warp break up repeated motifs.
  const mirror = n => {
    const p = n - 2 * Math.floor(n / 2);
    return Math.floor((p <= 1 ? p : 2 - p) * (dustDetailSize - 1));
  };
  const sampleDetail = detail
    ? (u, v) => detail[mirror(v) * dustDetailSize + mirror(u)] / 255 - 0.5
    : () => 0;
  const lattice = makeNoiseLattice();
  const lerp = (a, b, t) => a + (b - a) * t;
  const smoothstep = (a, b, x) => {
    const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };
  function noise(x, y, z) {
    x -= 0.5;
    y -= 0.5;
    z -= 0.5;
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const iz = Math.floor(z);
    const tx = x - ix;
    const ty = y - iy;
    const tz = z - iz;
    const ax = ix & 31;
    const bx = (ix + 1) & 31;
    const ay = (iy & 31) << 5;
    const by = ((iy + 1) & 31) << 5;
    const az = (iz & 31) << 10;
    const bz = ((iz + 1) & 31) << 10;
    return lerp(
      lerp(lerp(lattice[az + ay + ax], lattice[az + ay + bx], tx),
        lerp(lattice[az + by + ax], lattice[az + by + bx], tx), ty),
      lerp(lerp(lattice[bz + ay + ax], lattice[bz + ay + bx], tx),
        lerp(lattice[bz + by + ax], lattice[bz + by + bx], tx), ty), tz
    ) / 255;
  }
  const [width, height, depth] = fieldSize;
  const voxels = new Uint8Array(width * height * depth * 4);
  const xPositions = Float64Array.from({ length: width }, (_, i) => ((i + 0.5) / width * 2 - 1) * fieldExtent[0]);
  const xEnvelope = xPositions.map(x => 1 - smoothstep(1.29, 1.90, Math.abs(x)));
  let offset = 0;
  for (let iz = 0; iz < depth; iz++) {
    const z = ((iz + 0.5) / depth * 2 - 1) * fieldExtent[2];
    const zEnvelope = 1 - smoothstep(0.86, 1.16, Math.abs(z));
    for (let iy = 0; iy < height; iy++) {
      const y = ((iy + 0.5) / height * 2 - 1) * fieldExtent[1];
      const yEnvelope = 1 - smoothstep(0.96, 1.60, Math.abs(y));
      for (let ix = 0; ix < width; ix++) {
        const x = xPositions[ix];
        const qx = x + (noise(x * 1.8 + 13.8, y * 1.8 + 2.1, z * 1.8 + 5.2) - 0.5) * 0.80;
        const qy = y + (noise(x * 2.2 + 3.2, y * 2.2 + 17.1, z * 2.2 + 9.7) - 0.5) * 0.80;
        const qz = z + (noise(x * 1.6 + 8.3, y * 1.6 + 4.2, z * 1.6 + 21.7) - 0.5) * 0.80;
        // Broad ionized walls follow curved sheets. Two dark channels cut
        // across them at different depths, opening a sightline into the core.
        const body = noise(qx * 3.7, qy * 3.4, qz * 3.1);
        const fold = noise(qx * 8.2 + 11, qy * 13.0 - 9, qz * 7.8 + 4);
        const sweep = qy - 0.43 * qx + 0.17 * qz + (fold - 0.5) * 0.14;
        const warped = sweep + (noise(qx * 12.6, sweep * 16.5, qz * 8.4) - 0.5) * 0.10;
        const strand = 1 - Math.abs(noise(qx * 13.8 + 4, warped * 37.2 + 18, qz * 13.2 - 9) * 2 - 1);
        const fracture = noise(qx * 23.5 - 6, warped * 58.1 + 21, qz * 21.5 + 4);
        const optical = sampleDetail(qx * 1.65 + qz * 1.1, warped * 2.5 - qz * 0.72) * 0.64
          + sampleDetail(qz * 1.91 - qx * 0.73, warped * 2.18 + qx * 0.33) * 0.36;
        const erosion = (body - 0.5) * 0.33 + (fold - 0.5) * 0.14 + (fracture - 0.5) * 0.085
          + optical * 0.12;

        const farWall = 0.37 - Math.abs(qz + 0.69 - 0.32 * qx + 0.19 * qy + (fold - 0.5) * 0.18);
        const curtain = 0.28 - Math.abs(qx - 0.60 + 0.27 * qy + 0.52 * qz + (fold - 0.5) * 0.28);
        const lowerFold = 0.22 - Math.abs(warped + 0.43 + 0.19 * qz + qx * qx * 0.20);
        const upperFold = 0.20 - Math.abs(warped - 0.58 - 0.29 * qz + (body - 0.5) * 0.15);
        const shelf = 0.21 - Math.abs(qz - 0.32 + 0.43 * qx - 0.29 * qy);
        const frontMask = smoothstep(-0.07, 0.51, Math.abs(qx + 0.15));
        const bank = Math.max(curtain, lowerFold, upperFold, shelf * frontMask - (1 - frontMask) * 0.16);

        const cavityX = (qx + 0.43 - 0.31 * qz) * 1.68;
        const cavityY = (qy + 0.06 + 0.37 * qx) * 2.52;
        const cavityZ = (qz + 0.11) * 0.72;
        const leftVoid = Math.sqrt(cavityX * cavityX + cavityY * cavityY + cavityZ * cavityZ);
        const canyon = qy + 0.19 + 0.34 * qx - 0.23 * qz
          + Math.sin(qx * 3.7 + qz * 1.5) * 0.17 + (fold - 0.5) * 0.39;
        const neck = 0.10 + 0.13 * body + 0.035 * Math.cos(qx * 9.0 + qz * 3.0);
        const channel = (1 - smoothstep(0.038, neck, Math.abs(canyon)))
          * (1 - smoothstep(-0.29, 0.54, qx)) * (0.25 + 0.22 * body);
        const cavity = (1 - smoothstep(0.25, 1.03, leftVoid)) * 0.64 + channel;
        const edge = Math.max(farWall * 0.91, bank) + erosion - cavity;
        const seam = Math.abs(canyon + (fracture - 0.53) * 0.099 - neck * 0.61);
        const branching = (1 - smoothstep(0.015, 0.084, seam))
          * smoothstep(0.39, 0.76, fold) * (1 - smoothstep(-0.05, 0.42, qx));

        const envelope = zEnvelope * xEnvelope[ix] * yEnvelope;
        const gas = smoothstep(0.014, 0.235, edge) * envelope;
        const ridge = smoothstep(0.61, 0.96, strand) * smoothstep(0.26, 0.68, fold);
        // Filaments have their own channel instead of sharing the broad gas threshold.
        const skin = 1 - smoothstep(0.018, 0.151, Math.abs(edge - 0.104));
        const filament = Math.max(skin * ridge * smoothstep(0.005, 0.079, edge),
          branching * smoothstep(-0.14, 0.02, edge) * 0.54)
          * (0.82 + smoothstep(0.01, 0.42, optical) * 0.47) * envelope;
        const dust = smoothstep(0.128, 0.308, bank + erosion + ridge * 0.106 - cavity - Math.min(optical, 0) * 0.17)
          * envelope;
        const spine = qx + 0.07 - qy * 0.32 + qz * 0.33 + (fold - 0.5) * 0.18;
        const ionization = (1 - smoothstep(0.045, 0.5, Math.abs(spine)))
          * smoothstep(0.03, 0.34, qy + 0.4) * (0.29 + 0.70 * smoothstep(0.25, 0.82, fold));
        voxels[offset++] = Math.round(gas * 255);
        voxels[offset++] = Math.round(dust * 255);
        voxels[offset++] = Math.round(filament * 255);
        voxels[offset++] = Math.round(ionization * 255);
      }
    }
    yield;
  }
  return voxels;
}

export function bakeDensity(detail) {
  const slices = densitySlices(detail);
  let slice = slices.next();
  while (!slice.done) slice = slices.next();
  return slice.value;
}

export async function bakeDensityAsync(active) {
  const slices = densitySlices();
  while (active()) {
    const deadline = performance.now() + 6;
    do {
      const slice = slices.next();
      if (slice.done) return slice.value;
    } while (performance.now() < deadline);
    await new Promise(resolve => setTimeout(resolve, 0));
  }
}
