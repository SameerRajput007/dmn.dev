import { bakeDensity, dustDetailSize } from "./nebulaDensity.js";

async function loadDetail() {
  try {
    const response = await fetch("/images/cinematic/astronomical-dust-detail.bin");
    if (!response.ok) return undefined;
    const bytes = new Uint8Array(await response.arrayBuffer());
    return bytes.length === dustDetailSize ** 2 ? bytes : undefined;
  } catch {
    // The procedural folds and filaments also work without the residual texture.
    return undefined;
  }
}

loadDetail().then(detail => {
  const density = bakeDensity(detail);
  self.postMessage(density, [density.buffer]);
});
