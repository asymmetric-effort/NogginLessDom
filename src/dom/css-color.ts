/**
 * CSS Color parsing, conversion, and WCAG contrast utilities.
 * Zero dependencies — implements CSS Color Level 4 parsing from scratch.
 * @module dom/css-color
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface RGBAColor {
  r: number; // 0-255
  g: number; // 0-255
  b: number; // 0-255
  a: number; // 0-1
}

// ---------------------------------------------------------------------------
// Named CSS colors (CSS Color Level 4 — 148 entries)
// ---------------------------------------------------------------------------

const NAMED_COLORS: Record<string, [number, number, number]> = {
  aliceblue: [240, 248, 255],
  antiquewhite: [250, 235, 215],
  aqua: [0, 255, 255],
  aquamarine: [127, 255, 212],
  azure: [240, 255, 255],
  beige: [245, 245, 220],
  bisque: [255, 228, 196],
  black: [0, 0, 0],
  blanchedalmond: [255, 235, 205],
  blue: [0, 0, 255],
  blueviolet: [138, 43, 226],
  brown: [165, 42, 42],
  burlywood: [222, 184, 135],
  cadetblue: [95, 158, 160],
  chartreuse: [127, 255, 0],
  chocolate: [210, 105, 30],
  coral: [255, 127, 80],
  cornflowerblue: [100, 149, 237],
  cornsilk: [255, 248, 220],
  crimson: [220, 20, 60],
  cyan: [0, 255, 255],
  darkblue: [0, 0, 139],
  darkcyan: [0, 139, 139],
  darkgoldenrod: [184, 134, 11],
  darkgray: [169, 169, 169],
  darkgreen: [0, 100, 0],
  darkgrey: [169, 169, 169],
  darkkhaki: [189, 183, 107],
  darkmagenta: [139, 0, 139],
  darkolivegreen: [85, 107, 47],
  darkorange: [255, 140, 0],
  darkorchid: [153, 50, 204],
  darkred: [139, 0, 0],
  darksalmon: [233, 150, 122],
  darkseagreen: [143, 188, 143],
  darkslateblue: [72, 61, 139],
  darkslategray: [47, 79, 79],
  darkslategrey: [47, 79, 79],
  darkturquoise: [0, 206, 209],
  darkviolet: [148, 0, 211],
  deeppink: [255, 20, 147],
  deepskyblue: [0, 191, 255],
  dimgray: [105, 105, 105],
  dimgrey: [105, 105, 105],
  dodgerblue: [30, 144, 255],
  firebrick: [178, 34, 34],
  floralwhite: [255, 250, 240],
  forestgreen: [34, 139, 34],
  fuchsia: [255, 0, 255],
  gainsboro: [220, 220, 220],
  ghostwhite: [248, 248, 255],
  gold: [255, 215, 0],
  goldenrod: [218, 165, 32],
  gray: [128, 128, 128],
  green: [0, 128, 0],
  greenyellow: [173, 255, 47],
  grey: [128, 128, 128],
  honeydew: [240, 255, 240],
  hotpink: [255, 105, 180],
  indianred: [205, 92, 92],
  indigo: [75, 0, 130],
  ivory: [255, 255, 240],
  khaki: [240, 230, 140],
  lavender: [230, 230, 250],
  lavenderblush: [255, 240, 245],
  lawngreen: [124, 252, 0],
  lemonchiffon: [255, 250, 205],
  lightblue: [173, 216, 230],
  lightcoral: [240, 128, 128],
  lightcyan: [224, 255, 255],
  lightgoldenrodyellow: [250, 250, 210],
  lightgray: [211, 211, 211],
  lightgreen: [144, 238, 144],
  lightgrey: [211, 211, 211],
  lightpink: [255, 182, 193],
  lightsalmon: [255, 160, 122],
  lightseagreen: [32, 178, 170],
  lightskyblue: [135, 206, 250],
  lightslategray: [119, 136, 153],
  lightslategrey: [119, 136, 153],
  lightsteelblue: [176, 196, 222],
  lightyellow: [255, 255, 224],
  lime: [0, 255, 0],
  limegreen: [50, 205, 50],
  linen: [250, 240, 230],
  magenta: [255, 0, 255],
  maroon: [128, 0, 0],
  mediumaquamarine: [102, 205, 170],
  mediumblue: [0, 0, 205],
  mediumorchid: [186, 85, 211],
  mediumpurple: [147, 111, 219],
  mediumseagreen: [60, 179, 113],
  mediumslateblue: [123, 104, 238],
  mediumspringgreen: [0, 250, 154],
  mediumturquoise: [72, 209, 204],
  mediumvioletred: [199, 21, 133],
  midnightblue: [25, 25, 112],
  mintcream: [245, 255, 250],
  mistyrose: [255, 228, 225],
  moccasin: [255, 228, 181],
  navajowhite: [255, 222, 173],
  navy: [0, 0, 128],
  oldlace: [253, 245, 230],
  olive: [128, 128, 0],
  olivedrab: [107, 142, 35],
  orange: [255, 165, 0],
  orangered: [255, 69, 0],
  orchid: [218, 112, 214],
  palegoldenrod: [238, 232, 170],
  palegreen: [152, 251, 152],
  paleturquoise: [175, 238, 238],
  palevioletred: [219, 112, 147],
  papayawhip: [255, 239, 213],
  peachpuff: [255, 218, 185],
  peru: [205, 133, 63],
  pink: [255, 192, 203],
  plum: [221, 160, 221],
  powderblue: [176, 224, 230],
  purple: [128, 0, 128],
  rebeccapurple: [102, 51, 153],
  red: [255, 0, 0],
  rosybrown: [188, 143, 143],
  royalblue: [65, 105, 225],
  saddlebrown: [139, 69, 19],
  salmon: [250, 128, 114],
  sandybrown: [244, 164, 96],
  seagreen: [46, 139, 87],
  seashell: [255, 245, 238],
  sienna: [160, 82, 45],
  silver: [192, 192, 192],
  skyblue: [135, 206, 235],
  slateblue: [106, 90, 205],
  slategray: [112, 128, 144],
  slategrey: [112, 128, 144],
  snow: [255, 250, 250],
  springgreen: [0, 255, 127],
  steelblue: [70, 130, 180],
  tan: [210, 180, 140],
  teal: [0, 128, 128],
  thistle: [216, 191, 216],
  tomato: [255, 99, 71],
  turquoise: [64, 224, 208],
  violet: [238, 130, 238],
  wheat: [245, 222, 179],
  white: [255, 255, 255],
  whitesmoke: [245, 245, 245],
  yellow: [255, 255, 0],
  yellowgreen: [154, 205, 50],
};

// ---------------------------------------------------------------------------
// HSL ↔ RGB conversion
// ---------------------------------------------------------------------------

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  // h in [0, 360), s and l in [0, 1]
  h = ((h % 360) + 360) % 360;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;

  let r1: number, g1: number, b1: number;
  if (h < 60) {
    [r1, g1, b1] = [c, x, 0];
  } else if (h < 120) {
    [r1, g1, b1] = [x, c, 0];
  } else if (h < 180) {
    [r1, g1, b1] = [0, c, x];
  } else if (h < 240) {
    [r1, g1, b1] = [0, x, c];
  } else if (h < 300) {
    [r1, g1, b1] = [x, 0, c];
  } else {
    [r1, g1, b1] = [c, 0, x];
  }

  return [
    Math.round((r1 + m) * 255),
    Math.round((g1 + m) * 255),
    Math.round((b1 + m) * 255),
  ];
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h: number;
  if (max === r) {
    h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
  } else if (max === g) {
    h = ((b - r) / d + 2) * 60;
  } else {
    h = ((r - g) / d + 4) * 60;
  }
  return [Math.round(h), s, l];
}

// ---------------------------------------------------------------------------
// Parsing
// ---------------------------------------------------------------------------

function clamp(val: number, min: number, max: number): number {
  return Math.min(Math.max(val, min), max);
}

function parseAlpha(val: string): number {
  const trimmed = val.trim();
  if (trimmed.endsWith('%')) {
    return clamp(parseFloat(trimmed) / 100, 0, 1);
  }
  return clamp(parseFloat(trimmed), 0, 1);
}

function parseHex(hex: string): RGBAColor | null {
  const h = hex.startsWith('#') ? hex.slice(1) : hex;
  if (!/^[0-9a-f]+$/i.test(h)) return null;
  if (h.length === 3) {
    return {
      r: parseInt(h[0]! + h[0]!, 16),
      g: parseInt(h[1]! + h[1]!, 16),
      b: parseInt(h[2]! + h[2]!, 16),
      a: 1,
    };
  }
  if (h.length === 4) {
    return {
      r: parseInt(h[0]! + h[0]!, 16),
      g: parseInt(h[1]! + h[1]!, 16),
      b: parseInt(h[2]! + h[2]!, 16),
      a: parseInt(h[3]! + h[3]!, 16) / 255,
    };
  }
  if (h.length === 6) {
    return {
      r: parseInt(h.slice(0, 2), 16),
      g: parseInt(h.slice(2, 4), 16),
      b: parseInt(h.slice(4, 6), 16),
      a: 1,
    };
  }
  if (h.length === 8) {
    return {
      r: parseInt(h.slice(0, 2), 16),
      g: parseInt(h.slice(2, 4), 16),
      b: parseInt(h.slice(4, 6), 16),
      a: parseInt(h.slice(6, 8), 16) / 255,
    };
  }
  return null;
}

function parseRgbFunction(value: string): RGBAColor | null {
  // rgb(255, 128, 0) or rgb(255 128 0) or rgb(255 128 0 / 0.5)
  const inner = value
    .replace(/^rgba?\(/, '')
    .replace(/\)$/, '')
    .trim();
  // Check for slash syntax (modern)
  const slashParts = inner.split('/');
  const colorPart = slashParts[0]!.trim();
  const alphaPart = slashParts[1]?.trim();

  // Split on comma or whitespace
  const parts = colorPart.split(/[,\s]+/).filter((p) => p.length > 0);
  if (parts.length < 3) return null;

  const r = parts[0]!.endsWith('%')
    ? Math.round((parseFloat(parts[0]!) / 100) * 255)
    : parseInt(parts[0]!, 10);
  const g = parts[1]!.endsWith('%')
    ? Math.round((parseFloat(parts[1]!) / 100) * 255)
    : parseInt(parts[1]!, 10);
  const b = parts[2]!.endsWith('%')
    ? Math.round((parseFloat(parts[2]!) / 100) * 255)
    : parseInt(parts[2]!, 10);

  let a = 1;
  if (alphaPart) {
    a = parseAlpha(alphaPart);
  } else if (parts.length >= 4) {
    a = parseAlpha(parts[3]!);
  }

  return {
    r: clamp(Math.round(r), 0, 255),
    g: clamp(Math.round(g), 0, 255),
    b: clamp(Math.round(b), 0, 255),
    a,
  };
}

function parseHslFunction(value: string): RGBAColor | null {
  // hsl(120, 50%, 50%) or hsl(120 50% 50%) or hsl(120 50% 50% / 0.5)
  const inner = value
    .replace(/^hsla?\(/, '')
    .replace(/\)$/, '')
    .trim();
  const slashParts = inner.split('/');
  const colorPart = slashParts[0]!.trim();
  const alphaPart = slashParts[1]?.trim();

  const parts = colorPart.split(/[,\s]+/).filter((p) => p.length > 0);
  if (parts.length < 3) return null;

  const h = parseFloat(parts[0]!);
  const s = parseFloat(parts[1]!) / 100;
  const l = parseFloat(parts[2]!) / 100;

  let a = 1;
  if (alphaPart) {
    a = parseAlpha(alphaPart);
  } else if (parts.length >= 4) {
    a = parseAlpha(parts[3]!);
  }

  const [r, g, b] = hslToRgb(h, clamp(s, 0, 1), clamp(l, 0, 1));

  return { r, g, b, a: clamp(a, 0, 1) };
}

/**
 * Parse any CSS color value into an RGBAColor.
 * Supports hex (#rgb, #rrggbb, #rrggbbaa), rgb(), rgba(), hsl(), hsla(),
 * named colors, and `transparent`.
 */
export function parseColor(value: string): RGBAColor | null {
  const trimmed = value.trim().toLowerCase();

  if (trimmed === 'transparent') {
    return { r: 0, g: 0, b: 0, a: 0 };
  }

  if (trimmed === 'currentcolor') {
    return null; // must be resolved by caller with context
  }

  // Hex
  if (trimmed.startsWith('#')) {
    return parseHex(trimmed);
  }

  // rgb() / rgba()
  if (trimmed.startsWith('rgb')) {
    return parseRgbFunction(trimmed);
  }

  // hsl() / hsla()
  if (trimmed.startsWith('hsl')) {
    return parseHslFunction(trimmed);
  }

  // Named color
  const named = NAMED_COLORS[trimmed];
  if (named) {
    return { r: named[0], g: named[1], b: named[2], a: 1 };
  }

  return null;
}

// ---------------------------------------------------------------------------
// Conversion
// ---------------------------------------------------------------------------

/**
 * Convert an RGBAColor to a hex string (#rrggbb or #rrggbbaa).
 */
export function colorToHex(color: RGBAColor): string {
  const r = color.r.toString(16).padStart(2, '0');
  const g = color.g.toString(16).padStart(2, '0');
  const b = color.b.toString(16).padStart(2, '0');
  if (color.a < 1) {
    const a = Math.round(color.a * 255)
      .toString(16)
      .padStart(2, '0');
    return `#${r}${g}${b}${a}`;
  }
  return `#${r}${g}${b}`;
}

/**
 * Convert an RGBAColor to an rgb()/rgba() string.
 */
export function colorToRgb(color: RGBAColor): string {
  if (color.a < 1) {
    return `rgba(${color.r}, ${color.g}, ${color.b}, ${color.a})`;
  }
  return `rgb(${color.r}, ${color.g}, ${color.b})`;
}

/**
 * Convert an RGBAColor to an hsl()/hsla() string.
 */
export function colorToHsl(color: RGBAColor): string {
  const [h, s, l] = rgbToHsl(color.r, color.g, color.b);
  const sp = Math.round(s * 100);
  const lp = Math.round(l * 100);
  if (color.a < 1) {
    return `hsla(${h}, ${sp}%, ${lp}%, ${color.a})`;
  }
  return `hsl(${h}, ${sp}%, ${lp}%)`;
}

// ---------------------------------------------------------------------------
// WCAG contrast
// ---------------------------------------------------------------------------

/**
 * Linearize a single sRGB channel value (0-255) for luminance calculation.
 */
function linearize(channel: number): number {
  const c = channel / 255;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

/**
 * Compute the relative luminance of a color per WCAG 2.1.
 * Returns a value between 0 (black) and 1 (white).
 */
export function relativeLuminance(color: RGBAColor): number {
  return (
    0.2126 * linearize(color.r) +
    0.7152 * linearize(color.g) +
    0.0722 * linearize(color.b)
  );
}

/**
 * Compute the contrast ratio between two colors per WCAG 2.1.
 * Returns a value >= 1 (1:1 for identical colors, 21:1 for black/white).
 */
export function contrastRatio(c1: RGBAColor, c2: RGBAColor): number {
  const l1 = relativeLuminance(c1);
  const l2 = relativeLuminance(c2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Check whether two colors meet a WCAG contrast threshold.
 *
 * @param fg - Foreground color (any CSS color string)
 * @param bg - Background color (any CSS color string)
 * @param level - 'AA' or 'AAA'
 * @param size - 'normal' (< 18pt / < 14pt bold) or 'large' (>= 18pt / >= 14pt bold)
 */
export function meetsWCAG(
  fg: string,
  bg: string,
  level: 'AA' | 'AAA' = 'AA',
  size: 'normal' | 'large' = 'normal',
): boolean {
  const fgColor = parseColor(fg);
  const bgColor = parseColor(bg);
  if (!fgColor || !bgColor) return false;

  const ratio = contrastRatio(fgColor, bgColor);

  if (level === 'AAA') {
    return size === 'large' ? ratio >= 4.5 : ratio >= 7;
  }
  // AA
  return size === 'large' ? ratio >= 3 : ratio >= 4.5;
}

/**
 * Replace `currentColor` keyword in a CSS value with the resolved color.
 */
export function resolveCurrentColor(
  value: string,
  currentColor: string,
): string {
  return value.replace(/\bcurrentColor\b/gi, currentColor);
}
