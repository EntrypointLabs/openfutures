export type KitId = "harbor" | "citrus" | "graphite" | "signal" | "paper";
export type KitMode = "dark" | "light";
export type KitUpDown = "gr" | "br" | "to" | "ag";
export type KitChart = "candles" | "line";
export type KitLayout = "classic" | "mirror" | "wide";
export type KitExperience = "pro" | "lite";
export type KitProduct = "perps" | "spot";
export type KitDensity = "comfortable" | "compact";

export interface Kit {
  id: KitId;
  name: string;
  tag: string;
  accent: string;
  r: number;
  mode: KitMode;
  ud: KitUpDown;
  chart: KitChart;
  o: KitLayout;
}

export const KITS: Kit[] = [
  {
    id: "harbor",
    name: "Harbor",
    tag: "Calm navy, soft cards and pill controls.",
    accent: "#7c8cf0",
    r: 12,
    mode: "dark",
    ud: "gr",
    chart: "candles",
    o: "classic",
  },
  {
    id: "citrus",
    name: "Citrus",
    tag: "A loud colour block over a dark sheet.",
    accent: "#2a43ff",
    r: 22,
    mode: "dark",
    ud: "gr",
    chart: "line",
    o: "wide",
  },
  {
    id: "graphite",
    name: "Graphite",
    tag: "Neutral greys, an icon rail and large rounded panels.",
    accent: "#3b9eea",
    r: 18,
    mode: "dark",
    ud: "ag",
    chart: "candles",
    o: "classic",
  },
  {
    id: "signal",
    name: "Signal",
    tag: "Dense and fast, for people who trade all day.",
    accent: "#7be38a",
    r: 6,
    mode: "dark",
    ud: "gr",
    chart: "candles",
    o: "mirror",
  },
  {
    id: "paper",
    name: "Paper",
    tag: "Light, quiet and editorial.",
    accent: "#2f6b55",
    r: 4,
    mode: "light",
    ud: "gr",
    chart: "candles",
    o: "classic",
  },
];

/** Up and down colours per scheme; "ag" (accent and grey) is derived from the accent. */
export const UP_DOWN_COLOURS: Partial<Record<KitUpDown, [up: string, down: string]>> = {
  gr: ["#2fbf8f", "#f0506e"],
  br: ["#3b9eea", "#f0506e"],
  to: ["#2cc4b0", "#f59e42"],
};

export type InstallTarget =
  | "shadcn"
  | "mui"
  | "chakra"
  | "mantine"
  | "antd"
  | "tailwind"
  | "flutter"
  | "swift";

export const INSTALL_TARGETS: [InstallTarget, string][] = [
  ["shadcn", "shadcn/ui"],
  ["mui", "Material UI"],
  ["chakra", "Chakra UI"],
  ["mantine", "Mantine"],
  ["antd", "Ant Design"],
  ["tailwind", "Tailwind CSS"],
  ["flutter", "Flutter"],
  ["swift", "SwiftUI"],
];

export type KitScreen = "trade" | "predict" | "markets" | "portfolio" | "swap" | "copy";

export const KIT_SCREENS: [KitScreen, string][] = [
  ["trade", "Terminal"],
  ["predict", "Predictions"],
  ["markets", "Markets"],
  ["portfolio", "Portfolio"],
  ["swap", "Swap"],
  ["copy", "Copy Trading"],
];

export type KitBlock =
  | "b-swap"
  | "b-ticket"
  | "b-chart"
  | "b-book"
  | "b-lite"
  | "b-pos"
  | "b-event"
  | "b-leader";

export const KIT_BLOCKS: [KitBlock, string][] = [
  ["b-swap", "Swap"],
  ["b-ticket", "Order Ticket"],
  ["b-chart", "Price Chart"],
  ["b-book", "Order Book"],
  ["b-lite", "Lite Ticket"],
  ["b-pos", "Positions"],
  ["b-event", "Prediction Card"],
  ["b-leader", "Trader Card"],
];

export type KitView = KitScreen | KitBlock;

/** The settings a kit preview is drawn with, serialised into its mount signature. */
export interface KitPreviewSignature {
  k: KitId;
  d: "d" | "m";
  v: KitView;
  m?: KitMode;
  a?: string;
  u?: KitUpDown;
  r?: number;
  n?: KitDensity;
  c?: KitChart;
  x?: KitExperience;
  p?: KitProduct;
  o?: KitLayout;
}

/** `#abc` or `abcdef` style input as a lowercase `#rrggbb`, or null when it is not a colour. */
export function normaliseHex(value: string | null | undefined): string | null {
  let hex = String(value || "").replace("#", "");
  if (hex.length === 3) {
    hex = hex.replace(/./g, "$&$&");
  }
  return /^[0-9a-fA-F]{6}$/.test(hex) ? "#" + hex.toLowerCase() : null;
}

/** Near-black or white, whichever reads on top of `colour`. */
export function contrastOn(colour: string): string {
  const hex = (normaliseHex(colour) || "#000000").slice(1);
  const red = parseInt(hex.substr(0, 2), 16);
  const green = parseInt(hex.substr(2, 2), 16);
  const blue = parseInt(hex.substr(4, 2), 16);
  return (red * 299 + green * 587 + blue * 114) / 1e3 > 150 ? "#0b0b0b" : "#ffffff";
}
