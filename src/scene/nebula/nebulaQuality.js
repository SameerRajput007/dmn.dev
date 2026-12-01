// Scale only the offscreen pixel budget. World-space step spacing, the
// material field, and the full-resolution star composite retain their detail.
const profiles = [
  { name: "Low", scale: 0.75 },
  { name: "Balanced", scale: 0.90 },
  { name: "High", scale: 1 },
  { name: "Ultra", scale: 1.12 }
];

export function createNebulaQuality(mobile) {
  const initial = mobile ? 1 : 2;
  const budget = 1000 / (mobile ? 30 : 60);
  let level = initial;
  let scale = 1;
  let average = budget;
  let slow = 0;
  let headroom = 0;

  return {
    get profile() { return profiles[level].name; },
    sample(frameMs) {
      if (!(frameMs > 0 && frameMs < 100)) return scale;
      average += (Math.min(frameMs, budget * 1.65) - average) * 0.06;
      slow = average > budget * 1.19 ? slow + frameMs : 0;
      headroom = average < budget * 0.93 ? headroom + frameMs : 0;
      if (slow > 700 && level > 0) {
        level--;
        slow = headroom = 0;
        average = budget;
      } else if (headroom > 4300 && level < profiles.length - 1) {
        level++;
        slow = headroom = 0;
        average = budget;
      }
      const target = profiles[level].scale / profiles[initial].scale;
      scale += Math.max(-0.005, Math.min(0.005, target - scale));
      return scale;
    },
    reset() {
      slow = headroom = 0;
      average = budget;
    }
  };
}
