// Colour maths for the token build: OKLCH → sRGB, gamut checks, WCAG 2 contrast.
// OKLab matrices are Björn Ottosson's (https://bottosson.github.io/posts/oklab/), as used by CSS Color 4.

const toRad = Math.PI / 180;

/** OKLCH → linear sRGB [r, g, b] (may fall outside 0..1 when out of gamut). */
export function oklchToLinearSrgb(L, C, H) {
  const a = C * Math.cos(H * toRad);
  const b = C * Math.sin(H * toRad);
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;
  const l = l_ ** 3, m = m_ ** 3, s = s_ ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

const EPS = 1e-6;
export function inSrgbGamut(L, C, H) {
  return oklchToLinearSrgb(L, C, H).every((v) => v >= -EPS && v <= 1 + EPS);
}

/** Distance between two OKLCH colours in OKLab (ΔEOK, as CSS Color 4 defines it): lightness, chroma and hue
    together. CSS Color 4's gamut mapping treats 0.02 as just noticeable. */
export function deltaEOK([L1, C1, H1], [L2, C2, H2]) {
  const da = C1 * Math.cos(H1 * toRad) - C2 * Math.cos(H2 * toRad);
  const db = C1 * Math.sin(H1 * toRad) - C2 * Math.sin(H2 * toRad);
  return Math.hypot(L1 - L2, da, db);
}

/** Largest chroma at this lightness and hue that still fits in sRGB. */
export function maxChroma(L, H) {
  let lo = 0, hi = 0.5;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (inSrgbGamut(L, mid, H)) lo = mid; else hi = mid;
  }
  return lo;
}

const encode = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
const decode = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const clamp01 = (v) => Math.min(1, Math.max(0, v));

/** OKLCH → 8-bit sRGB [r, g, b], clamped. Rendering happens at 8 bits, so contrast is computed from these. */
export function oklchToRgb8(L, C, H) {
  return oklchToLinearSrgb(L, C, H).map((v) => Math.round(clamp01(encode(clamp01(v))) * 255));
}

export const rgb8ToHex = (rgb) => "#" + rgb.map((v) => v.toString(16).padStart(2, "0")).join("");

/** WCAG 2 relative luminance of an 8-bit sRGB colour. */
export function luminance(rgb) {
  const [r, g, b] = rgb.map((v) => decode(v / 255));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG 2 contrast ratio between two 8-bit sRGB colours. */
export function contrast(rgbA, rgbB) {
  const [hi, lo] = [luminance(rgbA), luminance(rgbB)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Composite a translucent colour over an opaque one (8-bit sRGB, alpha 0..1). */
export function over(rgbTop, alpha, rgbBottom) {
  return rgbTop.map((v, i) => Math.round(v * alpha + rgbBottom[i] * (1 - alpha)));
}

/** Round OKLCH components the way they are written to CSS and JSON. */
export const roundOklch = ([L, C, H]) => [Number(L.toFixed(4)), Number(C.toFixed(4)), Number(H.toFixed(2))];

export const cssOklch = ([L, C, H], alpha = 1) =>
  `oklch(${+(L * 100).toFixed(2)}% ${C} ${H}${alpha < 1 ? ` / ${alpha}` : ""})`;

/** 8-bit sRGB → OKLab lightness L (0..1). */
export function rgb8ToOklabL(rgb) {
  const [r, g, b] = rgb.map((v) => decode(v / 255));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
}
