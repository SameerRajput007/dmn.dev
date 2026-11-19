import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";

const source = process.argv[2];
if (!source) throw new Error("Pass the project's ESO Eagle Nebula source image.");
const size = 256;
const frame = execFileSync("ffmpeg", [
  "-v", "error", "-i", source, "-vf",
  "crop=iw*0.42:ih*0.42:iw*0.28:ih*0.37,scale=256:256,format=gray",
  "-frames:v", "1", "-f", "rawvideo", "-pix_fmt", "gray", "-"
]);
if (frame.length !== size * size) throw new Error("Unexpected decoded image size.");

function blur(input, radius) {
  const horizontal = new Float32Array(input.length);
  const output = new Float32Array(input.length);
  const edge = i => Math.max(0, Math.min(size - 1, i));
  const width = radius * 2 + 1;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let sum = 0;
      for (let i = -radius; i <= radius; i++) sum += input[y * size + edge(x + i)];
      horizontal[y * size + x] = sum / width;
    }
  }
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let sum = 0;
      for (let i = -radius; i <= radius; i++) sum += horizontal[edge(y + i) * size + x];
      output[y * size + x] = sum / width;
    }
  }
  return output;
}

const fine = blur(frame, 1);
const broad = blur(fine, 9);
const data = Uint8Array.from(fine, (pixel, i) => {
  const residual = Math.max(-31, Math.min(29, pixel - broad[i]));
  return Math.round(128 + residual * 3.9);
});
writeFileSync(new URL("../public/images/cinematic/astronomical-dust-detail.bin", import.meta.url), data);
