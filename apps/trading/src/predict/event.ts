import { NEWS, SAMPLE_COMMENTS, TRADER_HANDLES } from "./data";
import { formatAgo, formatCents, formatNumber, formatPct, formatUsd } from "./format";
import { seededRandom } from "./random";
import { findOutcome, markets, orderBook, priceOf, sideLabel } from "./store";
import type { ChartRange, Market, Outcome, SeriesPoint, Side } from "./types";

export const RANGES: ChartRange[] = ["1H", "6H", "1D", "1W", "1M", "ALL"];
export const RANGE_LABEL: Record<ChartRange, string> = {
  "1H": "1H",
  "6H": "6H",
  "1D": "1D",
  "1W": "1W",
  "1M": "1M",
  ALL: "All",
};
export const RANGE_WORD: Record<ChartRange, string> = {
  "1H": "Past Hour",
  "6H": "Past 6 Hours",
  "1D": "Past Day",
  "1W": "Past Week",
  "1M": "Past Month",
  ALL: "All Time",
};
const LINE_COLORS = ["var(--long)", "var(--v2)", "var(--v3)", "var(--v4)"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function pad2(n: number) {
  return (n < 10 ? "0" : "") + n;
}

export function timeLabel(time: number, range: ChartRange, full?: boolean) {
  const date = new Date(time);
  const clock = pad2(date.getUTCHours()) + ":" + pad2(date.getUTCMinutes());
  const day = MONTHS[date.getUTCMonth()] + " " + date.getUTCDate();
  if (full) {
    return day + ", " + clock + " UTC";
  }
  return range === "1H" || range === "6H" || range === "1D" ? clock : day;
}

/** Ids of the outcomes drawn on the market chart, most likely first, and each one's colour. */
export function chartLines(market: Market): { ids: string[]; colorOf: Record<string, string> } {
  const outcomes =
    market.type === "binary"
      ? market.outcomes.slice(0, 1)
      : market.outcomes
          .slice()
          .sort((a, b) => b.p - a.p)
          .slice(0, 4);
  const ids = outcomes.map((outcome) => outcome.id);
  const colorOf: Record<string, string> = {};
  ids.forEach((id, i) => {
    colorOf[id] = LINE_COLORS[i];
  });
  return { ids, colorOf };
}

export interface ChartGeometry {
  width: number;
  height: number;
  plotWidth: number;
  padTop: number;
  plotHeight: number;
  count: number;
  x: (index: number) => number;
  y: (p: number) => number;
}

export interface Candle {
  x: string;
  highY: string;
  lowY: string;
  bodyX: string;
  bodyY: string;
  bodyWidth: string;
  bodyHeight: string;
  color: string;
}

export interface EventChart {
  geometry: ChartGeometry;
  gridLines: { y: number; label: string }[];
  baseY: number;
  timeLabels: { x: string; anchor: "start" | "middle" | "end"; text: string }[];
  /** Back to front. */
  lines: { id: string; path?: string; candles?: Candle[]; color: string }[];
  ends: {
    id: string;
    cy: string;
    label?: { y: string; text: string; fill: string };
    color: string;
  }[];
}

export function buildEventChart(options: {
  width: number;
  height: number;
  lineIds: string[];
  colorOf: Record<string, string>;
  series: Record<string, SeriesPoint[]>;
  range: ChartRange;
  binary: boolean;
  candles: boolean;
}): EventChart {
  const { width, height, lineIds, colorOf, series, range, binary } = options;
  const padRight = 6;
  const padTop = 16;
  const padBottom = 26;
  const plotWidth = width - padRight;
  const plotHeight = height - padTop - padBottom;
  let min = 1;
  let max = 0;
  let count = 0;
  lineIds.forEach((id) => {
    const points = series[id];
    count = points.length;
    points.forEach((point) => {
      min = Math.min(min, point.p);
      max = Math.max(max, point.p);
    });
  });
  min *= 100;
  max *= 100;
  const pad = Math.max(1, (max - min) * 0.18);
  let step = 20;
  let low = 0;
  let high = 100;
  for (const candidate of [0.5, 1, 2, 5, 10, 20]) {
    let from = Math.max(0, Math.floor((min - pad) / candidate) * candidate);
    let to = from + candidate * 5;
    if (to > 100) {
      to = 100;
      from = 100 - candidate * 5;
    }
    if ((from <= min - pad * 0.5 && to >= max + pad * 0.5) || candidate === 20) {
      step = candidate;
      low = from;
      high = to;
      break;
    }
  }
  high = Math.min(high, Math.max(low + step * 4.4, max + pad));
  const x = (index: number) => (plotWidth * index) / (count - 1);
  const y = (p: number) => padTop + plotHeight * (1 - (p * 100 - low) / (high - low));

  const gridLines = [];
  for (let i = 1; i <= 4; i++) {
    const value = low + step * i;
    if (value > high) {
      break;
    }
    gridLines.push({
      y: Math.round(y(value / 100)) + 0.5,
      label: (step < 1 ? value.toFixed(1) : value) + "%",
    });
  }

  const first = series[lineIds[0]];
  const labelCount = width < 480 ? 4 : 5;
  const timeLabels: EventChart["timeLabels"] = [];
  for (let i = 0; i < labelCount; i++) {
    const index = Math.round(((count - 1) * i) / (labelCount - 1));
    timeLabels.push({
      x: x(index).toFixed(1),
      anchor: i === 0 ? "start" : i === labelCount - 1 ? "end" : "middle",
      text: timeLabel(first[index].t, range),
    });
  }

  const ends: { id: string; y: number; p: number }[] = [];
  const lines = lineIds
    .slice()
    .reverse()
    .map((id) => {
      const points = series[id];
      const last = points[points.length - 1];
      ends.push({ id, y: y(last.p), p: last.p });
      if (!options.candles) {
        const path = points
          .map((point, i) => (i ? "L" : "M") + x(i).toFixed(1) + " " + y(point.p).toFixed(1))
          .join("");
        return { id, path, color: colorOf[id] };
      }
      const group = Math.max(2, Math.round(points.length / 36));
      const bodyWidth = Math.max(2, (plotWidth / Math.ceil(points.length / group)) * 0.58);
      const candles: Candle[] = [];
      for (let from = 0; from < points.length - 1; from += group) {
        const to = Math.min(points.length - 1, from + group);
        const open = points[from].p;
        const close = points[to].p;
        let top = Math.max(open, close);
        let bottom = Math.min(open, close);
        for (let i = from; i <= to; i++) {
          top = Math.max(top, points[i].p);
          bottom = Math.min(bottom, points[i].p);
        }
        // The series has one value per step, so wicks are stretched a little to read as candles.
        const wobble = Math.abs(open - close) * 0.6 + 0.0015;
        top += (wobble * ((from * 7) % 5)) / 5;
        bottom -= (wobble * ((from * 3) % 5)) / 5;
        const centre = (x(from) + x(to)) / 2;
        candles.push({
          x: centre.toFixed(1),
          highY: y(top).toFixed(1),
          lowY: y(bottom).toFixed(1),
          bodyX: (centre - bodyWidth / 2).toFixed(1),
          bodyY: y(Math.max(open, close)).toFixed(1),
          bodyWidth: bodyWidth.toFixed(1),
          bodyHeight: Math.max(1.5, Math.abs(y(open) - y(close))).toFixed(1),
          color: close >= open ? "var(--long)" : "var(--short)",
        });
      }
      return { id, candles, color: colorOf[id] };
    });

  ends.sort((a, b) => a.y - b.y);
  let lastLabelY = -99;
  const placedEnds = ends.map((end) => {
    let labelY = end.y - 9;
    if (labelY < 11) {
      labelY = end.y + 17;
    }
    if (labelY < lastLabelY + 13) {
      labelY = lastLabelY + 13;
    }
    lastLabelY = labelY;
    return {
      id: end.id,
      cy: end.y.toFixed(1),
      color: colorOf[end.id],
      label:
        !binary && width < 480
          ? undefined
          : {
              y: labelY.toFixed(1),
              text: binary ? (end.p * 100).toFixed(1) + "%" : formatPct(end.p),
              fill: end.id === lineIds[0] ? "var(--up)" : colorOf[end.id],
            },
    };
  });

  return {
    geometry: { width, height, plotWidth, padTop, plotHeight, count, x, y },
    gridLines,
    baseY: padTop + plotHeight + 0.5,
    timeLabels,
    lines,
    ends: placedEnds,
  };
}

export interface BookRow {
  kind: "ask" | "bid";
  depth: string;
  price: string;
  shares: string;
  total: string;
}

export function bookRows(market: Market, outcomeId: string, side: Side) {
  const book = orderBook(market, outcomeId, side);
  const depth = 6;
  const cumulative = (levels: typeof book.asks) => {
    let shares = 0;
    let total = 0;
    return levels.slice(0, depth).map((level) => {
      shares += level.sz;
      total += level.sz * level.p;
      return { ...level, cum: shares, tot: total };
    });
  };
  const asks = cumulative(book.asks);
  const bids = cumulative(book.bids);
  const deepest = Math.max(asks.at(-1)?.cum || 0, bids.at(-1)?.cum || 0, 1);
  const row = (level: (typeof asks)[number], kind: "ask" | "bid"): BookRow => ({
    kind,
    depth: ((level.cum / deepest) * 100).toFixed(1) + "%",
    price: formatCents(level.p),
    shares: formatNumber(level.sz),
    total: formatUsd(level.tot),
  });
  return {
    asks: asks.reverse().map((level) => row(level, "ask")),
    bids: bids.map((level) => row(level, "bid")),
    last: formatCents(book.last),
    spread: formatCents(book.spread),
  };
}

function pick<T>(random: () => number, list: T[]): T {
  return list[Math.floor(random() * list.length)];
}

export interface ActivityRow {
  handle: string;
  bought: boolean;
  side: Side;
  outcome: Outcome;
  shares: string;
  price: string;
  ago: string;
}

export function recentActivity(market: Market): ActivityRow[] {
  const random = seededRandom(market.id + "activity");
  let seconds = 6;
  const rows: ActivityRow[] = [];
  for (let i = 0; i < 10; i++) {
    const handle = pick(random, TRADER_HANDLES);
    const bought = random() > 0.28;
    const side: Side = random() > 0.42 ? "yes" : "no";
    const outcome = pick(random, market.outcomes);
    const shares = Math.round(15 + Math.pow(random(), 2.2) * 2400);
    const price = Math.min(
      0.99,
      Math.max(0.01, priceOf(market, outcome.id, side) + (random() - 0.5) * 0.02),
    );
    seconds += 5 + random() * 90 * (i + 1);
    rows.push({
      handle,
      bought,
      side,
      outcome,
      shares: formatNumber(shares),
      price: formatCents(price),
      ago: formatAgo(seconds),
    });
  }
  return rows;
}

export function topHolders(market: Market, outcome: Outcome, side: Side) {
  const random = seededRandom(market.id + outcome.id + side + "holders");
  let shares = 9000 + random() * 42000;
  const used = new Set<string>();
  const rows: { handle: string; shares: string }[] = [];
  for (let i = 0; i < 6; i++) {
    let handle = pick(random, TRADER_HANDLES);
    let guard = 0;
    while (used.has(handle) && guard++ < 30) {
      handle = pick(random, TRADER_HANDLES);
    }
    used.add(handle);
    rows.push({ handle, shares: formatNumber(Math.round(shares)) });
    shares *= 0.48 + random() * 0.36;
  }
  return rows;
}

export function sampleComments(market: Market) {
  const random = seededRandom(market.id + "comments");
  let seconds = 240;
  const usedComments = new Set<number>();
  const usedHandles = new Set<string>();
  const rows: { handle: string; ago: string; text: string }[] = [];
  for (let i = 0; i < 5; i++) {
    let comment = Math.floor(random() * SAMPLE_COMMENTS.length);
    let handle = pick(random, TRADER_HANDLES);
    let guard = 0;
    while (usedComments.has(comment)) {
      comment = (comment + 1) % SAMPLE_COMMENTS.length;
    }
    while (usedHandles.has(handle) && guard++ < 30) {
      handle = pick(random, TRADER_HANDLES);
    }
    usedComments.add(comment);
    usedHandles.add(handle);
    seconds += 300 + random() * 5200 * (i + 1);
    rows.push({ handle, ago: formatAgo(seconds), text: SAMPLE_COMMENTS[comment] });
  }
  return rows;
}

/** Up to four other markets: the same category first, then the most traded. */
export function relatedMarkets(market: Market): Market[] {
  const same = markets.filter((other) => other.id !== market.id && other.cat === market.cat);
  const rest = markets
    .filter((other) => other.id !== market.id && other.cat !== market.cat)
    .sort((a, b) => b.vol - a.vol);
  return same.concat(rest).slice(0, 4);
}

export function marketNews(market: Market) {
  const random = seededRandom(market.id + "news");
  let minutes = 8;
  return (NEWS[market.cat] || NEWS.markets).map(([headline, publication]) => {
    minutes += 6 + Math.floor(random() * 70);
    return { headline, publication, ago: formatAgo(minutes * 60) };
  });
}

export function yesLabel(market: Market) {
  return sideLabel(market, "yes");
}

export function outcomeById(market: Market, id: string) {
  return findOutcome(market, id);
}
