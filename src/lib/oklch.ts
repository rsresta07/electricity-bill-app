/** React Native can't read `oklch(...)` and draws nothing for it, so `theme.ts` turns each color into `rgb(...)` once, at the start. */
export function toRgb(color: string): string {
  const m = /^oklch\(([\d.]+)% ([\d.]+) ([\d.]+)\)$/.exec(color);
  if (!m) throw new Error(`Not an oklch color: ${color}`);
  const [light, chroma, hue] = [Number(m[1]) / 100, Number(m[2]), (Number(m[3]) * Math.PI) / 180];
  const a = chroma * Math.cos(hue);
  const b = chroma * Math.sin(hue);
  const l = (light + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const n = (light - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (light - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const channels = [
    4.0767416621 * l - 3.3077115913 * n + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * n - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * n + 1.707614701 * s,
  ].map((v) => {
    const on = Math.min(1, Math.max(0, v)); // a few colors lie just outside what a screen can show
    return Math.round(255 * (on <= 0.0031308 ? 12.92 * on : 1.055 * on ** (1 / 2.4) - 0.055));
  });
  return `rgb(${channels.join(", ")})`;
}
