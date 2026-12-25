import { hashString, seededRandom } from "@openfutures/core";

type Point = [number, number];

const BACKDROP_COLORS = [
  "#123b8c",
  "#0e5560",
  "#41204f",
  "#1d4d38",
  "#8c3a1b",
  "#16233f",
  "#6e5712",
  "#7a2441",
  "#2b2f9e",
  "#2f3a2b",
];
const SKIN_COLORS = [
  "#dd3b61",
  "#ef6c4d",
  "#f2a53a",
  "#b765d4",
  "#2fb6a5",
  "#5b9dff",
  "#9fd23e",
  "#f1b79c",
  "#a2603f",
  "#cf9150",
];
const FRAME_COLORS = ["#f4c430", "#f6f6f4", "#ff7c2e", "#171717", "#5de6b4", "#ff7fb8"];
const HEADWEAR_COLORS = [
  "#f2f2f0",
  "#f2f2f0",
  "#e6d3b0",
  "#2a2d33",
  "#cfe3f0",
  "#f0c9c9",
  "#c0392b",
  "#2f6f4f",
];
const ACCENT_COLORS = ["#141416", "#141416", "#3b2417", "#a8441c", "#d7d7d7"];
const LENS_COLOR = "#0c0c0f";
const FRAME_WIDTH = 3.4;

const avatarCache: Record<string, string> = {};

/** Returns the hex colour as `hsl()` with its lightness moved by `lightnessShift` (-1 to 1). */
function shade(hex: string, lightnessShift: number): string {
  const digits = hex.replace("#", "");
  const red = parseInt(digits.substr(0, 2), 16) / 255;
  const green = parseInt(digits.substr(2, 2), 16) / 255;
  const blue = parseInt(digits.substr(4, 2), 16) / 255;
  const max = Math.max(red, green, blue);
  const min = Math.min(red, green, blue);
  let lightness = (max + min) / 2;
  let hue = 0;
  let saturation = 0;
  const spread = max - min;
  if (spread) {
    saturation = lightness > 0.5 ? spread / (2 - max - min) : spread / (max + min);
    hue =
      max === red
        ? (green - blue) / spread + (green < blue ? 6 : 0)
        : max === green
          ? (blue - red) / spread + 2
          : (red - green) / spread + 4;
    hue *= 60;
  }
  lightness = Math.max(0.04, Math.min(0.97, lightness + lightnessShift));
  return (
    "hsl(" +
    Math.round(hue) +
    " " +
    Math.round(saturation * 100) +
    "% " +
    Math.round(lightness * 100) +
    "%)"
  );
}

/** Deterministic faceted portrait for a user name, returned as an SVG data URI. */
export function identicon(seedText: string): string {
  if (avatarCache[seedText]) {
    return avatarCache[seedText];
  }
  const rng = seededRandom(hashString("av2" + seedText));
  const pick = (colors: string[]) => colors[Math.floor(rng() * colors.length)];
  const jitter = (value: number, amount: number) =>
    +(value + (rng() - 0.5) * 2 * amount).toFixed(1);

  const backdrop = pick(BACKDROP_COLORS);
  const skin = pick(SKIN_COLORS);
  const frame = pick(FRAME_COLORS);
  const headwear = pick(HEADWEAR_COLORS);
  const crest = pick(ACCENT_COLORS);
  const headStyle = Math.floor(rng() * 8);
  const eyeStyle = Math.floor(rng() * 8);
  const mouthStyle = Math.floor(rng() * 6);
  const isMirrored = rng() > 0.5;

  let shapes = "";
  const polygon = (points: Point[], fill: string) => {
    shapes +=
      '<path d="M' +
      points.map((point) => point[0] + " " + point[1]).join("L") +
      'Z" fill="' +
      fill +
      '"/>';
  };
  const facets = (center: Point, outline: Point[], shifts: number[], color: string) => {
    for (let i = 0; i < outline.length; i++) {
      polygon(
        [center, outline[i], outline[(i + 1) % outline.length]],
        shade(color, shifts[i % shifts.length]),
      );
    }
  };

  const crown: Point = [46, 16];
  const brow: Point = [jitter(70, 2), jitter(25, 1.5)];
  const noseBridge: Point = [jitter(79, 1.5), jitter(41, 1.5)];
  const noseTip: Point = [jitter(88.5, 2.5), jitter(62, 2.5)];
  const upperLip: Point = [78, jitter(67, 1)];
  const lowerLip: Point = [77, jitter(74, 1)];
  const chin: Point = [jitter(71, 2), jitter(87, 2)];
  const jaw: Point = [44, jitter(82, 2)];
  const ear: Point = [34, 50];
  const faceCenter: Point = [60, 52];

  polygon(
    [
      [34, 58],
      [44, 82],
      [71, 86],
      [74, 100],
      [20, 100],
    ],
    shade(skin, -0.24),
  );
  polygon(
    [
      [44, 82],
      [71, 86],
      [74, 100],
      [52, 100],
    ],
    shade(skin, -0.3),
  );
  facets(
    faceCenter,
    [ear, crown, brow, noseBridge, noseTip, upperLip, lowerLip, chin, jaw],
    [0.04, 0.1, 0.05, -0.02, -0.12, -0.06, -0.16, -0.2, -0.08],
    skin,
  );
  polygon([noseBridge, noseTip, [73, 56]], shade(skin, 0.07));

  if (headStyle <= 3) {
    facets(
      [36, 52],
      [
        [72, 24],
        [50, 8],
        [24, 22],
        [12, 56],
        [6, 100],
        [40, 100],
        [44, 70],
        [40, 48],
        [50, 36],
        [60, 30],
      ],
      [0.04, 0.08, -0.04, -0.1, -0.2, -0.12, -0.02, 0.02, 0.06, 0.1],
      headwear,
    );
    polygon(
      [
        [24, 22],
        [12, 56],
        [34, 44],
      ],
      shade(headwear, -0.14),
    );
    if (headStyle === 3) {
      shapes +=
        '<path d="M31 21Q52 5 75 25" fill="none" stroke="#151515" stroke-width="3.2" stroke-linecap="round"/>';
    }
  } else if (headStyle === 4) {
    facets(
      [52, 26],
      [
        [34, 40],
        [36, 18],
        [58, 8],
        [76, 20],
        [74, 32],
        [56, 29],
      ],
      [0.05, 0.1, 0.02, -0.06, -0.1, 0],
      headwear,
    );
    polygon(
      [
        [33, 41],
        [33, 31],
        [75, 33],
        [76, 40],
        [56, 38],
      ],
      shade(headwear, 0.12),
    );
  } else if (headStyle === 5) {
    facets(
      [54, 24],
      [
        [34, 38],
        [38, 14],
        [60, 8],
        [78, 20],
        [74, 30],
        [56, 28],
      ],
      [0.05, 0.1, 0.02, -0.06, -0.1, 0],
      headwear,
    );
    polygon(
      [
        [70, 24],
        [97, 35],
        [92, 40],
        [72, 32],
      ],
      shade(headwear, -0.16),
    );
  } else if (headStyle === 6) {
    facets(
      [52, 28],
      [
        [36, 40],
        [34, 16],
        [44, 24],
        [50, 4],
        [58, 22],
        [68, 8],
        [72, 26],
        [58, 32],
      ],
      [0.06, 0.1, -0.02, -0.08, 0.04, -0.04, -0.1, 0],
      crest,
    );
  } else {
    polygon(
      [
        [34, 52],
        [30, 30],
        [40, 14],
        [50, 22],
        [44, 44],
      ],
      shade(skin, -0.1),
    );
  }

  const framed = '" fill="' + LENS_COLOR + '" stroke="' + frame + '" stroke-width="' + FRAME_WIDTH;
  if (eyeStyle <= 3) {
    shapes +=
      '<circle cx="57" cy="41" r="10.5' +
      framed +
      '"/><circle cx="79" cy="43" r="8.6' +
      framed +
      '"/>';
    shapes +=
      '<path d="M67 40Q70 38 71 41" fill="none" stroke="' +
      frame +
      '" stroke-width="2.6" stroke-linecap="round"/><path d="M50 36Q52 33 56 33" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="1.6" stroke-linecap="round"/><path d="M74 40Q75 38 78 38" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="1.4" stroke-linecap="round"/>';
  } else if (eyeStyle === 4 || eyeStyle === 5) {
    shapes +=
      '<rect x="46" y="32" width="21" height="16" rx="3' +
      framed +
      '"/><rect x="70" y="34" width="17" height="14" rx="3' +
      framed +
      '"/><path d="M67 38H70" stroke="' +
      frame +
      '" stroke-width="2.6"/><path d="M50 36L58 36" stroke="#fff" stroke-opacity=".35" stroke-width="1.5" stroke-linecap="round"/>';
  } else if (eyeStyle === 6) {
    shapes +=
      '<path d="M44 34H89L86 49Q72 53 58 49Q50 47 46 44Z' +
      framed +
      '" stroke-linejoin="round"/><path d="M50 38H64" stroke="#fff" stroke-opacity=".35" stroke-width="1.6" stroke-linecap="round"/>';
  } else {
    shapes +=
      '<circle cx="58" cy="41" r="2.4" fill="#16161a"/><circle cx="79" cy="43" r="2.1" fill="#16161a"/><path d="M52 35Q58 32 64 35M73 37Q79 34 85 38" fill="none" stroke="' +
      shade(skin, -0.34) +
      '" stroke-width="2.4" stroke-linecap="round"/>';
  }

  const facialHair = pick(ACCENT_COLORS);
  const smallMoustache =
    '<path d="M68 68Q74 64 79 67Q85 64 90 69Q84 70 79 70Q73 71 68 68Z" fill="' + facialHair + '"/>';
  if (mouthStyle === 0 || mouthStyle === 1) {
    shapes +=
      '<path d="M63 68Q70 61 78 66Q86 61 93 70Q86 70 78 71Q70 72 63 68Z" fill="' +
      facialHair +
      '"/>';
  } else if (mouthStyle === 2) {
    shapes += smallMoustache;
  } else if (mouthStyle === 3) {
    shapes += smallMoustache;
    polygon(
      [
        [66, 80],
        [76, 77],
        [75, 88],
        [70, 90],
      ],
      facialHair,
    );
  } else if (mouthStyle === 4) {
    shapes +=
      '<path d="M60 69Q68 59 78 65Q87 58 95 68Q99 72 93 73Q86 69 78 70Q70 71 60 69Z" fill="' +
      facialHair +
      '"/>';
  } else {
    shapes += '<path d="M71 75L81 74L79 78Z" fill="' + shade(skin, -0.28) + '"/>';
  }

  const portrait = isMirrored
    ? '<g transform="translate(100 0) scale(-1 1)">' + shapes + "</g>"
    : shapes;
  const svgMarkup =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' +
    shade(backdrop, 0.06) +
    '"/><stop offset="1" stop-color="' +
    shade(backdrop, -0.08) +
    '"/></linearGradient><filter id="n" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="' +
    (hashString(seedText) % 90) +
    '"/><feColorMatrix values="0.6 0.6 0.6 0 -0.3 0.6 0.6 0.6 0 -0.3 0.6 0.6 0.6 0 -0.3 0 0 0 0 1"/></filter></defs><rect width="100" height="100" fill="url(#g)"/>' +
    portrait +
    '<rect width="100" height="100" filter="url(#n)" opacity=".36" style="mix-blend-mode:overlay"/></svg>';
  const encoded = svgMarkup
    .replace(/"/g, "'")
    .replace(/%/g, "%25")
    .replace(/#/g, "%23")
    .replace(/</g, "%3C")
    .replace(/>/g, "%3E");
  return (avatarCache[seedText] = "data:image/svg+xml;charset=utf-8," + encoded);
}
