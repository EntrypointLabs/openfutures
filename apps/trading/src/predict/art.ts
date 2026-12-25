import { LOGOS } from "@/assets/logos";
import { seededRandom } from "./random";
import type { Market, Outcome, Side, Source } from "./types";

const INK = "#14161b";
const PAPER = "#f4f4f2";
function svg(background: string, body: string) {
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="' +
    background +
    '"/>' +
    body +
    "</svg>"
  );
}
function text(label: string, y: number, size: number, fill: string) {
  return (
    '<text x="32" y="' +
    y +
    '" text-anchor="middle" font-family="Geist,Inter,Helvetica Neue,Arial,sans-serif" font-weight="800" font-size="' +
    size +
    '" fill="' +
    fill +
    '">' +
    label +
    "</text>"
  );
}
function split(left: string, right: string) {
  return (
    '<path d="M0 0h32v64H0z" fill="' + left + '"/><path d="M32 0h32v64H32z" fill="' + right + '"/>'
  );
}
function jersey(background: string, shirt: string, ink: string, label: string) {
  return svg(
    background,
    '<path d="M22 13l-11 6 4 10 6-2v24h22V27l6 2 4-10-11-6c-2 4-5 6-10 6s-8-2-10-6z" fill="' +
      shirt +
      '"/>' +
      text(label, 41, 11, ink),
  );
}
function calendar(month: string) {
  return svg(
    "#17131f",
    '<rect x="11" y="13" width="42" height="40" rx="4" fill="' +
      PAPER +
      '"/><path d="M11 17a4 4 0 0 1 4-4h34a4 4 0 0 1 4 4v9H11z" fill="#8f4bf0"/>' +
      text("'27", 22.5, 8.5, "#fff") +
      text(month, 45, 14, INK),
  );
}
function range(highlighted: number) {
  let bars = "";
  for (let k = 0; k < 5; k++)
    bars +=
      '<rect x="' +
      (9 + k * 9.5) +
      '" y="' +
      (k === highlighted ? 14 : 24) +
      '" width="7.500" height="' +
      (k === highlighted ? 36 : 26) +
      '" rx="2" fill="#fff"' +
      (k === highlighted ? "" : ' fill-opacity=".38"') +
      "/>";
  return svg("#f7931a", bars);
}
function rate(body: string) {
  return svg("#12284c", body);
}

const BALL =
  '<circle cx="32" cy="32" r="15" fill="#fff"/><path d="M32 24l7.600 5.500-2.900 9h-9.400l-2.900-9z" fill="' +
  INK +
  '"/><path d="M32 24v-7M39.600 29.500l6.800-2.200M36.700 38.500l4.200 5.800M27.300 38.500l-4.200 5.800M24.400 29.500l-6.800-2.200" stroke="' +
  INK +
  '" stroke-width="2"/>';
const HOOP =
  '<circle cx="32" cy="32" r="15" fill="#f08a24"/><path d="M17 32h30M32 17v30M21.500 21.500c5 5 5 16 0 21M42.500 21.500c-5 5-5 16 0 21" stroke="' +
  INK +
  '" stroke-width="1.800" fill="none"/>';

const MARKET_ART: Record<string, string> = {
  "ars-bha": svg("#c8102e", split("#c8102e", "#0a56b8") + BALL),
  "lal-bos": svg("#552583", split("#552583", "#0d6b3a") + HOOP),
  "spotify-dec12": svg(
    "#1b1036",
    '<rect x="11" y="32" width="8" height="20" rx="2" fill="#ff4d8d"/><rect x="23" y="18" width="8" height="34" rx="2" fill="#ff4d8d"/><rect x="35" y="26" width="8" height="26" rx="2" fill="#ff86b0"/><rect x="47" y="12" width="8" height="40" rx="2" fill="#ff4d8d"/>',
  ),
  "fed-dec": svg(
    "#12284c",
    '<path d="M11 26 32 12l21 14z" fill="#e9edf5"/><path d="M13 29h38v3H13zM16 34h5v14h-5zM25 34h5v14h-5zM34 34h5v14h-5zM43 34h5v14h-5zM11 50h42v4H11z" fill="#e9edf5"/>',
  ),
  "us100-25k": svg(
    "#0c1d2e",
    '<path d="M16 22v26M28 14v30M40 24v24M52 10v28" stroke="#8fa3bd" stroke-width="1.600"/><rect x="12" y="28" width="8" height="14" rx="1" fill="#d7303a"/><rect x="24" y="20" width="8" height="18" rx="1" fill="#2d63f5"/><rect x="36" y="30" width="8" height="12" rx="1" fill="#d7303a"/><rect x="48" y="14" width="8" height="18" rx="1" fill="#2d63f5"/>',
  ),
  "cpi-nov": svg(
    "#f2a33a",
    '<circle cx="21" cy="21" r="7" fill="none" stroke="' +
      INK +
      '" stroke-width="5"/><circle cx="43" cy="43" r="7" fill="none" stroke="' +
      INK +
      '" stroke-width="5"/><path d="M46 14 18 50" stroke="' +
      INK +
      '" stroke-width="5" stroke-linecap="round"/>',
  ),
  boxoffice: svg(
    "#7a1420",
    '<rect x="11" y="27" width="42" height="25" rx="2" fill="' +
      PAPER +
      '"/><path d="M11 15h42v9H11z" fill="' +
      INK +
      '"/><path d="M15 15l6 9h-7zM27 15l6 9h-7l-6-9zM39 15l6 9h-7l-6-9zM51 15l2 3v6h-3l-6-9z" fill="' +
      PAPER +
      '"/><path d="M18 35h28M18 42h18" stroke="' +
      INK +
      '" stroke-width="3" stroke-linecap="round"/>',
  ),
};
const OUTCOME_ART: Record<string, string> = {
  "spotify-dec12:velvet": svg(
    "#3b1466",
    '<path d="M0 22c12-8 20 8 32 0s20-8 32 0v42H0z" fill="#6a2bb8"/><path d="M0 36c12-8 20 8 32 0s20-8 32 0v28H0z" fill="#9a5be0"/><path d="M0 50c12-8 20 8 32 0s20-8 32 0v14H0z" fill="#c9a2f5"/>',
  ),
  "spotify-dec12:slow-burn": svg(
    "#1a0d0a",
    '<path d="M32 8c3 10 15 15 15 29a15 15 0 0 1-30 0c0-6 2-9 6-13 1 5 3 7 5 7-1-8 1-15 4-23z" fill="#e8442e"/><path d="M32 30c2 5 7 8 7 14a7 7 0 0 1-14 0c0-5 4-8 7-14z" fill="#ffb340"/>',
  ),
  "spotify-dec12:paper-moons": svg(
    "#0f1d3d",
    '<circle cx="28" cy="30" r="15" fill="#f3e9c6"/><circle cx="35" cy="25" r="13" fill="#0f1d3d"/><circle cx="47" cy="45" r="6" fill="#f3e9c6"/><circle cx="50" cy="43" r="5" fill="#0f1d3d"/><circle cx="48" cy="14" r="1.500" fill="#f3e9c6"/><circle cx="14" cy="50" r="1.500" fill="#f3e9c6"/>',
  ),
  "boxoffice:northern": svg(
    "#071a2b",
    '<path d="M-2 22c14-12 22 8 34-2s22-10 34 0" fill="none" stroke="#3fd0d6" stroke-width="5" stroke-linecap="round"/><path d="M-2 32c14-12 22 8 34-2s22-10 34 0" fill="none" stroke="#8f6bff" stroke-width="5" stroke-linecap="round"/><path d="M0 64 18 40l10 12 12-18 24 30z" fill="#0b0f17"/><path d="m40 34 5 7-5 3-4-4z" fill="#e9edf5"/>',
  ),
  "boxoffice:last-orbit": svg(
    "#0b0b14",
    '<circle cx="32" cy="32" r="13" fill="#e0683c"/><ellipse cx="32" cy="32" rx="25" ry="7" fill="none" stroke="#f4d7a8" stroke-width="2.500" transform="rotate(-20 32 32)"/><path d="M19.500 36.500a13 13 0 0 0 25 -9" fill="none" stroke="#e0683c" stroke-width="5"/><circle cx="10" cy="12" r="1.300" fill="#fff"/><circle cx="54" cy="52" r="1.300" fill="#fff"/><circle cx="50" cy="10" r="1" fill="#fff"/>',
  ),
  "boxoffice:harbor": svg(
    "#20343f",
    '<path d="M34 20 64 8v24z" fill="#f6e3a1" fill-opacity=".55"/><path d="M26 22h10l3 30H23z" fill="' +
      PAPER +
      '"/><path d="M25.200 32h11.600l.600 7H24.600z" fill="#d7303a"/><path d="M27 15h8v7h-8z" fill="#f6e3a1"/><path d="M25 15l6-5 6 5z" fill="' +
      INK +
      '"/><path d="M0 52h64v12H0z" fill="#14232b"/>',
  ),
  "boxoffice:other": svg(
    "#2a2a2e",
    '<circle cx="32" cy="32" r="19" fill="#8b8b92"/><circle cx="32" cy="20" r="5" fill="#2a2a2e"/><circle cx="32" cy="44" r="5" fill="#2a2a2e"/><circle cx="20" cy="32" r="5" fill="#2a2a2e"/><circle cx="44" cy="32" r="5" fill="#2a2a2e"/><circle cx="32" cy="32" r="2.500" fill="#2a2a2e"/>',
  ),
  "lal-bos:lal": jersey("#552583", "#fdb927", "#552583", "LAL"),
  "lal-bos:bos": jersey("#0d6b3a", "#ffffff", "#0d6b3a", "BOS"),
  "fed-dec:cut50": rate(
    '<path d="M18 16l14 14 14-14M18 34l14 14 14-14" fill="none" stroke="#e9edf5" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>',
  ),
  "fed-dec:cut25": rate(
    '<path d="M32 12v36M17 34l15 15 15-15" fill="none" stroke="#e9edf5" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>',
  ),
  "fed-dec:hold": rate(
    '<path d="M14 25h36M14 40h36" stroke="#e9edf5" stroke-width="6" stroke-linecap="round"/>',
  ),
  "btc-dec31:lt80": range(0),
  "btc-dec31:80-85": range(1),
  "btc-dec31:85-90": range(2),
  "btc-dec31:90-95": range(3),
  "btc-dec31:gt95": range(4),
  "sol-200:mar27": calendar("MAR"),
  "sol-200:jun27": calendar("JUN"),
  "sol-200:sep27": calendar("SEP"),
  "sol-200:dec27": calendar("DEC"),
};
const SIDE_ART: Record<string, string> = {
  "ars-bha:yes": jersey("#c8102e", "#ffffff", "#c8102e", "ARS"),
  "ars-bha:no": jersey("#0a56b8", "#ffffff", "#0a56b8", "BHA"),
};

const cache: Record<string, string> = {};

function dataUri(key: string, markup: string) {
  return (cache[key] ||= "data:image/svg+xml;utf8," + encodeURIComponent(markup));
}

const COIN_LOGO: Record<string, string> = { SOL: "sol", BTC: "btc", ETH: "eth", XAU: "xau" };

export function coinLogo(symbol: string | undefined): string {
  if (!symbol) {
    return "";
  }
  return LOGOS[COIN_LOGO[symbol] || symbol.toLowerCase()] || "";
}

export function marketArt(market: Market): string {
  return MARKET_ART[market.id] ? dataUri("m:" + market.id, MARKET_ART[market.id]) : "";
}

export function outcomeArt(market: Market, outcome: Outcome | undefined): string {
  const key = market.id + ":" + (outcome && outcome.id);
  return OUTCOME_ART[key] ? dataUri("o:" + key, OUTCOME_ART[key]) : "";
}

export function sideArt(market: Market, side: Side): string {
  const key = market.id + ":" + side;
  return SIDE_ART[key] ? dataUri("s:" + key, SIDE_ART[key]) : "";
}

const AVATAR_COLORS = [
  ["#2a3a5e", "#9db7ff"],
  ["#4a2338", "#ff9dc0"],
  ["#3a2f18", "#f2c46b"],
  ["#1f3b3d", "#8fe0e6"],
  ["#352a52", "#c3a6ff"],
  ["#40261f", "#ffb199"],
  ["#26303a", "#cfd8e3"],
];

/** A symmetric pixel avatar that is always the same for a given handle. */
export function avatarArt(handle: string): string {
  const key = "a:" + handle;
  if (cache[key]) {
    return cache[key];
  }
  const random = seededRandom("av" + handle);
  const colors = AVATAR_COLORS[Math.floor(random() * AVATAR_COLORS.length)];
  let cells = "";
  for (let y = 0; y < 5; y++) {
    for (let x = 0; x < 3; x++) {
      if (random() < 0.5) {
        continue;
      }
      cells += '<rect x="' + (12 + x * 8) + '" y="' + (12 + y * 8) + '" width="8" height="8"/>';
      if (x < 2) {
        cells +=
          '<rect x="' + (12 + (4 - x) * 8) + '" y="' + (12 + y * 8) + '" width="8" height="8"/>';
      }
    }
  }
  return dataUri(key, svg(colors[0], '<g fill="' + colors[1] + '">' + cells + "</g>"));
}

const SOURCE_BADGES: Record<string, [string, string, string]> = {
  spotify: ["SC", "#16302a", "#7fe3b6"],
  chainlink: ["CL", "#16234a", "#8fb0ff"],
  match: ["MF", "#3a1820", "#ff9aa5"],
  pyth: ["PY", "#2a1c46", "#c9a8ff"],
  nba: ["GF", "#3d2814", "#ffbe7a"],
  fed: ["FR", "#12284c", "#e9edf5"],
  bls: ["BL", "#2d2a16", "#f0dc8a"],
  nasdaq: ["NQ", "#0c2a33", "#8ad8ec"],
  boxoffice: ["BO", "#3a1420", "#ffb0bd"],
};

export function sourceArt(source: Pick<Source, "id" | "name">): string {
  const [initials, background, ink] = SOURCE_BADGES[source.id] || [
    source.name.slice(0, 2).toUpperCase(),
    "#26262a",
    "#e6e6e6",
  ];
  return dataUri("src:" + source.id, svg(background, text(initials, 41, 25, ink)));
}
