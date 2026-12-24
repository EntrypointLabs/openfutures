import { createMarkets, createSources, FEED_START } from "./data";
import { formatTimeLeft } from "./format";
import { feedRandom, seededRandom } from "./random";
import type {
  CategoryId,
  ChartRange,
  Market,
  OrderBook,
  OrderRequest,
  Outcome,
  Position,
  PositionInfo,
  PredictRoute,
  Quote,
  SeriesPoint,
  ShareTarget,
  Side,
  SortId,
  Source,
  TicketTarget,
  TradeResult,
} from "./types";

const HOUR = 3600e3;
const DAY = 24 * HOUR;
const LOADED_AT = Date.now();

/** Time on the simulated feed: it starts at a fixed instant and then runs with the wall clock. */
export function now() {
  return FEED_START + (Date.now() - LOADED_AT);
}

export const markets: Market[] = createMarkets();
export const sources: Source[] = createSources(markets);

export const positions: Position[] = [
  { marketId: "sol-130", outcomeId: "yes", side: "yes", shares: 123, avg: 0.381 },
  { marketId: "ars-bha", outcomeId: "yes", side: "yes", shares: 260, avg: 0.64 },
  { marketId: "spotify-dec12", outcomeId: "slow-burn", side: "yes", shares: 180, avg: 0.29 },
];

export const watched: Record<string, true> = { "sol-130": true, "spotify-dec12": true };

export interface Toast {
  id: number;
  message: string;
  kind?: "bad";
}

/** Page and overlay state that outlives any one component. */
export const ui = {
  balance: 870.3,
  active: false,
  route: { name: "browse", params: { cat: "all" } } as PredictRoute,
  /** Bumped on every navigation so that reopening the same market starts from a fresh page. */
  routeKey: 0,
  browse: {
    cat: "all" as CategoryId,
    sort: "volume" as SortId,
    view: "grid" as "grid" | "list",
    /** The sort was switched for the Ending Soon tab and goes back when the tab is left. */
    autoSort: false,
    hero: 0,
  },
  sortSheet: false,
  ticket: null as (TicketTarget & { key: number }) | null,
  share: null as (ShareTarget & { key: number }) | null,
  toasts: [] as Toast[],
};

export interface PredictEvents {
  /** Ids of the markets whose prices moved. */
  tick: string[];
  clock: undefined;
  positions: undefined;
  balance: undefined;
  watch: string;
  route: undefined;
  /** The browse page's category, sort or view was changed from outside the page. */
  browse: undefined;
  overlay: undefined;
}
export type PredictEvent = keyof PredictEvents;

type Listener<E extends PredictEvent> = (payload: PredictEvents[E]) => void;
const listeners: { [E in PredictEvent]?: Listener<E>[] } = {};
const versions: Record<string, number> = {};

export function on<E extends PredictEvent>(event: E, listener: Listener<E>): () => void {
  const list = (listeners[event] ||= []) as Listener<E>[];
  list.push(listener);
  return () => {
    const at = list.indexOf(listener);
    if (at >= 0) {
      list.splice(at, 1);
    }
  };
}

export function emit<E extends PredictEvent>(
  event: E,
  ...payload: PredictEvents[E] extends undefined ? [] : [PredictEvents[E]]
) {
  versions[event] = (versions[event] || 0) + 1;
  ((listeners[event] || []) as Listener<E>[]).slice().forEach((listener) => {
    listener(payload[0] as PredictEvents[E]);
  });
}

export function eventVersion(event: PredictEvent) {
  return versions[event] || 0;
}

export function findMarket(id: string | null | undefined): Market | null {
  return markets.find((market) => market.id === id) || null;
}

export function findOutcome(market: Market, outcomeId: string | null | undefined): Outcome {
  return market.outcomes.find((outcome) => outcome.id === outcomeId) || market.outcomes[0];
}

export function findSource(id: string): Source | null {
  return sources.find((source) => source.id === id) || null;
}

export function focusOutcome(market: Market) {
  return findOutcome(market, market.focus);
}

export function sideLabel(market: Market, side: Side) {
  return side === "no" ? market.noLabel || "No" : market.yesLabel || "Yes";
}

export function priceOf(market: Market, outcomeId: string, side: Side | undefined) {
  const p = findOutcome(market, outcomeId).p;
  return side === "no" ? 1 - p : p;
}

export function isLive(market: Market) {
  return !!market.live;
}

export function isEndingSoon(market: Market) {
  return market.closes - now() < 5 * DAY;
}

export function timeLeft(market: Market) {
  return formatTimeLeft(market.closes - now());
}

export function marketsIn(category: CategoryId): Market[] {
  if (category === "live") {
    return markets.filter(isLive);
  }
  if (category === "ending") {
    return markets.filter(isEndingSoon).sort((a, b) => a.closes - b.closes);
  }
  if (category !== "all") {
    return markets.filter((market) => market.cat === category);
  }
  return markets.slice();
}

const RANGE_POINTS: Record<ChartRange, number> = {
  "1H": 60,
  "6H": 72,
  "1D": 96,
  "1W": 84,
  "1M": 120,
  ALL: 160,
};
const RANGE_SPAN: Record<ChartRange, number> = {
  "1H": HOUR,
  "6H": 6 * HOUR,
  "1D": DAY,
  "1W": 7 * DAY,
  "1M": 30 * DAY,
  ALL: 90 * DAY,
};
const RANGE_VOLATILITY: Record<ChartRange, number> = {
  "1H": 0.006,
  "6H": 0.01,
  "1D": 0.014,
  "1W": 0.02,
  "1M": 0.026,
  ALL: 0.032,
};
const RANGE_DRIFT: Record<ChartRange, number> = {
  "1H": 0.3,
  "6H": 0.6,
  "1D": 1,
  "1W": 2.2,
  "1M": 4,
  ALL: 6,
};

/** Price history that ends at the outcome's current chance and is stable for a given seed. */
export function priceSeries(market: Market, outcomeId: string, range: ChartRange): SeriesPoint[] {
  const outcome = findOutcome(market, outcomeId);
  const count = RANGE_POINTS[range];
  const span = RANGE_SPAN[range];
  const random = seededRandom(market.id + outcomeId + range);
  const volatility = RANGE_VOLATILITY[range];
  const start = Math.min(
    0.96,
    Math.max(0.03, outcome.p - (outcome.d / 100) * RANGE_DRIFT[range] + (random() - 0.5) * 0.04),
  );
  const points: SeriesPoint[] = [];
  const end = now();
  let value = start;
  for (let i = 0; i < count; i++) {
    const progress = i / (count - 1);
    const target = start + (outcome.p - start) * progress;
    value += (target - value) * 0.18 + (random() - 0.5) * volatility * 2;
    value = Math.min(0.985, Math.max(0.015, value));
    points.push({ t: end - span + span * progress, p: i === count - 1 ? outcome.p : value });
  }
  return points;
}

export function orderBook(market: Market, outcomeId: string, side: Side = "yes"): OrderBook {
  const price = priceOf(market, outcomeId, side);
  const random = seededRandom(market.id + outcomeId + side + "book");
  const asks = [];
  const bids = [];
  const step = 0.001 * (price > 0.2 && price < 0.8 ? 10 : 5);
  const mid = Math.round(price * 1000) / 1000;
  for (let i = 0; i < 9; i++) {
    const ask = mid + step * (i + 0.5);
    const bid = mid - step * (i + 0.5);
    if (ask < 0.999) {
      asks.push({ p: ask, sz: Math.round(180 + random() * 2400 * (1 + i * 0.25)) });
    }
    if (bid > 0.001) {
      bids.push({ p: bid, sz: Math.round(180 + random() * 2400 * (1 + i * 0.25)) });
    }
  }
  return {
    asks,
    bids,
    last: mid,
    spread: asks.length && bids.length ? asks[0].p - bids[0].p : step,
  };
}

export function toggleWatch(marketId: string) {
  if (watched[marketId]) {
    delete watched[marketId];
  } else {
    watched[marketId] = true;
  }
  emit("watch", marketId);
  return !!watched[marketId];
}

export function positionInfo(position: Position): PositionInfo {
  const market = findMarket(position.marketId)!;
  const outcome = findOutcome(market, position.outcomeId);
  const price = priceOf(market, position.outcomeId, position.side);
  const value = position.shares * price;
  const cost = position.shares * position.avg;
  return {
    market,
    outcome,
    price,
    value,
    cost,
    pnl: value - cost,
    pnlPct: cost ? ((value - cost) / cost) * 100 : 0,
    label: (market.type === "multi" ? outcome.name + " " : "") + sideLabel(market, position.side),
  };
}

export function positionsFor(marketId: string) {
  return positions.filter((position) => position.marketId === marketId);
}

function matchingPosition(order: OrderRequest) {
  return positions.find(
    (position) =>
      position.marketId === order.marketId &&
      position.outcomeId === order.outcomeId &&
      position.side === order.side,
  );
}

export function quote(order: OrderRequest): Quote {
  const market = findMarket(order.marketId)!;
  const price = order.limit != null ? order.limit : priceOf(market, order.outcomeId, order.side);
  const amount = Math.max(0, Number(order.amount) || 0);
  const shares = price > 0 ? amount / price : 0;
  return { price, cost: amount, shares, payout: shares, profit: shares - amount };
}

export function trade(order: OrderRequest): TradeResult {
  const market = findMarket(order.marketId)!;
  const filled = quote(order);
  if (order.action === "sell") {
    const held = matchingPosition(order);
    if (!held) {
      return { ok: false, error: "No Position to Sell" };
    }
    const sold = Math.min(held.shares, filled.shares);
    held.shares -= sold;
    ui.balance += sold * filled.price;
    if (held.shares < 0.5) {
      positions.splice(positions.indexOf(held), 1);
    }
  } else {
    if (filled.cost > ui.balance + 1e-9) {
      return { ok: false, error: "Insufficient Balance" };
    }
    if (filled.cost <= 0) {
      return { ok: false, error: "Enter an Amount" };
    }
    ui.balance -= filled.cost;
    const held = matchingPosition(order);
    if (held) {
      held.avg = (held.avg * held.shares + filled.cost) / (held.shares + filled.shares);
      held.shares += filled.shares;
    } else {
      positions.unshift({
        marketId: order.marketId,
        outcomeId: order.outcomeId,
        side: order.side,
        shares: filled.shares,
        avg: filled.price,
      });
    }
    market.vol += filled.cost;
  }
  emit("positions");
  emit("balance");
  return { ok: true, quote: filled };
}

let overlayKey = 0;

export function openTicket(target: TicketTarget) {
  if (!findMarket(target.marketId)) {
    return;
  }
  ui.ticket = { ...target, key: ++overlayKey };
  emit("overlay");
}

export function closeTicket() {
  if (ui.ticket) {
    ui.ticket = null;
    emit("overlay");
  }
}

export function openShare(target: ShareTarget) {
  if (!findMarket(target.marketId)) {
    return;
  }
  ui.share = { ...target, key: ++overlayKey };
  emit("overlay");
}

export function closeShare() {
  if (ui.share) {
    ui.share = null;
    emit("overlay");
  }
}

export function setSortSheet(open: boolean) {
  if (ui.sortSheet !== open) {
    ui.sortSheet = open;
    emit("overlay");
  }
}

const TOAST_MS = 2600;

export function toast(message: string, kind?: "bad") {
  const entry: Toast = { id: ++overlayKey, message, kind };
  ui.toasts = [...ui.toasts, entry];
  emit("overlay");
  setTimeout(() => dismissToast(entry.id), TOAST_MS + 220);
}

function dismissToast(id: number) {
  ui.toasts = ui.toasts.filter((entry) => entry.id !== id);
  emit("overlay");
}

export const TOAST_VISIBLE_MS = TOAST_MS;

/** The page tells the feed when it is on screen: prices only move while someone is looking. */
export function setActive(active: boolean) {
  if (ui.active === active) {
    return;
  }
  ui.active = active;
  if (!active) {
    ui.ticket = null;
    ui.sortSheet = false;
    emit("overlay");
  }
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function tick() {
  if (!ui.active || document.hidden) {
    return;
  }
  const changed: string[] = [];
  markets.forEach((market) => {
    if (feedRandom() > (market.live ? 0.75 : 0.28)) {
      return;
    }
    const outcome = market.outcomes[Math.floor(feedRandom() * market.outcomes.length)];
    const wanted = (feedRandom() - 0.48) * (market.live ? 0.012 : 0.005);
    const next = clamp(outcome.p + wanted, 0.02, 0.97);
    const step = next - outcome.p;
    if (Math.abs(step) < 0.0005) {
      return;
    }
    outcome.p = next;
    outcome.d = Math.round((outcome.d + step * 100) * 10) / 10;
    outcome.flash = step > 0 ? "up" : "down";
    if (market.type === "multi" && !market.independent && market.outcomes.length > 1) {
      const others = market.outcomes.filter((other) => other !== outcome);
      const total = others.reduce((sum, other) => sum + other.p, 0);
      others.forEach((other) => {
        other.p = clamp(other.p - step * (other.p / total), 0.01, 0.97);
      });
    }
    market.vol += Math.round(feedRandom() * 900);
    changed.push(market.id);
  });
  sources.forEach((source) => {
    source.read =
      source.read < 60 && feedRandom() < 0.5 ? 1 + Math.floor(feedRandom() * 3) : source.read + 2;
  });
  if (changed.length) {
    emit("tick", changed);
  }
}

const tickTimer = setInterval(tick, 2000);
const clockTimer = setInterval(() => {
  if (ui.active && !document.hidden) {
    emit("clock");
  }
}, 1000);

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    clearInterval(tickTimer);
    clearInterval(clockTimer);
  });
}
