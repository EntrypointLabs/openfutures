import { hashString, seededRandom } from "@openfutures/core";

export interface Trader {
  id: string;
  tag: string;
  equity: number;
  /** Mean daily return, in percent. */
  drift: number;
  /** Daily return spread, in percent. */
  volatility: number;
  tradesPerDay: number;
  tradesWeekends?: boolean;
}

export const TRADERS: Trader[] = [
  {
    id: "tardfi",
    tag: "Majors Momentum",
    equity: 31800,
    drift: 0.3,
    volatility: 1.4,
    tradesPerDay: 4,
  },
  {
    id: "kaito",
    tag: "Altcoin Breakouts",
    equity: 18400,
    drift: 0.4,
    volatility: 2.6,
    tradesPerDay: 6,
  },
  {
    id: "maven",
    tag: "Macro and Indices",
    equity: 48900,
    drift: 0.18,
    volatility: 0.9,
    tradesPerDay: 2,
  },
  {
    id: "perp.queen",
    tag: "Funding Carry",
    equity: 42300,
    drift: 0.14,
    volatility: 0.5,
    tradesPerDay: 3,
  },
  {
    id: "deltaneutral",
    tag: "Delta Neutral Basis",
    equity: 27600,
    drift: 0.09,
    volatility: 0.35,
    tradesPerDay: 2,
  },
  {
    id: "nightowl",
    tag: "Asia Session Scalper",
    equity: 9200,
    drift: 0.52,
    volatility: 3.1,
    tradesPerDay: 14,
    tradesWeekends: true,
  },
  {
    id: "satoshi.sol",
    tag: "Solana Ecosystem",
    equity: 12700,
    drift: 0.34,
    volatility: 2.2,
    tradesPerDay: 5,
  },
  {
    id: "basisbob",
    tag: "Commodities and FX",
    equity: 36100,
    drift: 0.12,
    volatility: 0.8,
    tradesPerDay: 2,
  },
  {
    id: "longgamma",
    tag: "Index Volatility",
    equity: 22500,
    drift: 0.21,
    volatility: 1.7,
    tradesPerDay: 3,
  },
  {
    id: "vol.smile",
    tag: "Earnings and Equities",
    equity: 15300,
    drift: 0.26,
    volatility: 2,
    tradesPerDay: 4,
  },
  {
    id: "sigma.trades",
    tag: "Mean Reversion",
    equity: 19700,
    drift: 0.22,
    volatility: 1.2,
    tradesPerDay: 8,
  },
  {
    id: "gigabrain",
    tag: "High Risk Degen",
    equity: 8100,
    drift: 0.46,
    volatility: 4.2,
    tradesPerDay: 9,
    tradesWeekends: true,
  },
];

const HISTORY_DAYS = 150;
const DAY_MS = 86_400_000;

/** Traders watched before the user picks any, keyed by trader id, valued by when watching began. */
export function defaultWatchedTraders(dayNumber: number): Record<string, number> {
  return {
    maven: (dayNumber - 21) * DAY_MS,
    basisbob: (dayNumber - 44) * DAY_MS,
    deltaneutral: (dayNumber - 9) * DAY_MS,
    "vol.smile": (dayNumber - 3) * DAY_MS,
  };
}

const equityCache: Record<string, number[]> = {};

/** Daily equity for the 150 days ending on `dayNumber`, seeded per trader and calendar day. */
function equityHistory(trader: Trader, dayNumber: number): number[] {
  const cacheKey = trader.id + ":" + dayNumber;
  if (equityCache[cacheKey]) {
    return equityCache[cacheKey];
  }
  const growth = [1];
  for (let index = 0; index < HISTORY_DAYS; index++) {
    const day = dayNumber - (HISTORY_DAYS - 1 - index);
    const random = seededRandom(hashString(trader.id + ":d:" + day));
    const shock = (random() + random() + random() + random() - 2) * 1.732;
    const weekday = (day + 3) % 7;
    const activity = trader.tradesWeekends ? 1 : weekday >= 5 ? 0.35 : 1;
    const trades = Math.max(
      0,
      Math.round(trader.tradesPerDay * activity * (0.35 + 1.3 * random())),
    );
    const dailyReturn =
      trades === 0
        ? 0
        : (trader.drift + trader.volatility * shock) *
          (0.6 + 0.4 * Math.min(1, trades / trader.tradesPerDay));
    growth.push(growth[index] * (1 + dailyReturn / 100));
  }
  const scale = trader.equity / growth[HISTORY_DAYS];
  const equity = growth.map((value) => value * scale);
  equityCache[cacheKey] = equity;
  return equity;
}

/** Percent return over the trailing `days`. */
export function traderReturn(trader: Trader, dayNumber: number, days: number): number {
  const equity = equityHistory(trader, dayNumber);
  return (equity[HISTORY_DAYS] / equity[HISTORY_DAYS - days] - 1) * 100;
}
