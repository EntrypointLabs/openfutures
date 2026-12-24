export type Side = "yes" | "no";
export type CategoryId =
  "all" | "live" | "ending" | "crypto" | "sports" | "economy" | "markets" | "music" | "culture";
export type MarketCategory = Exclude<CategoryId, "all" | "live" | "ending">;
export type ChartRange = "1H" | "6H" | "1D" | "1W" | "1M" | "ALL";
export type FlashDirection = "up" | "down";

export interface Outcome {
  id: string;
  name: string;
  /** Probability of Yes, 0 to 1. */
  p: number;
  /** Change over the past day, in percentage points. */
  d: number;
  vol: number;
  /** Direction of the last simulated step that moved this outcome directly. */
  flash?: FlashDirection;
}

export interface LiveState {
  label: string;
  clock: string;
  score?: string;
}

export interface Market {
  id: string;
  q: string;
  cat: MarketCategory;
  type: "binary" | "multi";
  source: string;
  icon: { glyph?: string; coin?: string };
  vol: number;
  closesLabel: string;
  /** Timestamp on the prediction clock, see `now()`. */
  closes: number;
  live?: LiveState;
  /** Id of the outcome shown when a single one represents the market. */
  focus: string;
  focusName?: string;
  yesLabel?: string;
  noLabel?: string;
  /** Outcomes of a multi market that resolve separately, so their chances need not sum to 1. */
  independent?: boolean;
  outcomes: Outcome[];
  rules: string;
  vol24: number;
  liq: number;
  traders: number;
}

export interface Source {
  id: string;
  name: string;
  sub: string;
  /** Seconds since the source was last read. */
  read: number;
  markets: number;
  vol: number;
}

export interface Position {
  marketId: string;
  outcomeId: string;
  side: Side;
  shares: number;
  avg: number;
}

export interface PositionInfo {
  market: Market;
  outcome: Outcome;
  price: number;
  value: number;
  cost: number;
  pnl: number;
  pnlPct: number;
  label: string;
}

export interface SeriesPoint {
  t: number;
  p: number;
}

export interface BookLevel {
  p: number;
  sz: number;
}

export interface OrderBook {
  asks: BookLevel[];
  bids: BookLevel[];
  last: number;
  spread: number;
}

export interface OrderRequest {
  marketId: string;
  outcomeId: string;
  side: Side;
  action?: "buy" | "sell";
  amount?: number;
  limit?: number;
}

export interface Quote {
  price: number;
  cost: number;
  shares: number;
  payout: number;
  profit: number;
}

export type TradeResult = { ok: true; quote: Quote } | { ok: false; error: string };

export interface TicketTarget {
  marketId: string;
  outcomeId?: string;
  side?: Side;
  action?: "buy" | "sell";
}

export interface ShareTarget {
  marketId: string;
  mode?: "market" | "pos";
  pick?: { outcomeId: string; side: Side };
}

export interface EventParams {
  id: string;
  outcomeId?: string;
  side?: Side;
}

export type PredictRoute =
  { name: "browse"; params: { cat: CategoryId } } | { name: "event"; params: EventParams };

export type SortId = "volume" | "newest" | "ending" | "move";
