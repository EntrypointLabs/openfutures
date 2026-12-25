import { seededRandom } from "@openfutures/core";
import {
  LEADERBOARD_SIZE,
  POINT_SOURCES,
  TRADER_HANDLES,
  YOUR_HANDLE,
  YOUR_LIVE_SCORES,
  YOUR_WEEKLY_POINTS,
} from "@/data/points";

export interface PointsTrader {
  name: string;
  you: boolean;
  /** Points per source for each converted week, oldest first. */
  weeks: number[][];
  /** Score per source in the live week. */
  live: number[];
}

/** "all", or a week number as text. */
export type Period = string;

export interface RankedTrader {
  trader: PointsTrader;
  /** Earnings per source in the period. */
  bySource: number[];
  total: number;
  rank: number;
}

function randomAddress(rng: () => number): string {
  const hex = (length: number) => {
    let text = "";
    for (let i = 0; i < length; i++) {
      text += "0123456789abcdef".charAt(Math.floor(rng() * 16));
    }
    return text;
  };
  return "0x" + hex(2) + "…" + hex(4);
}

const rosters = new Map<number, PointsTrader[]>();

/** Everyone on the leaderboards in the given live week, the signed-in trader last. */
export function seasonRoster(liveWeek: number): PointsTrader[] {
  const cached = rosters.get(liveWeek);
  if (cached) {
    return cached;
  }
  const rng = seededRandom(5521);
  const handleUses: Record<string, number> = {};
  const roster: PointsTrader[] = [];
  for (let index = 0; index < LEADERBOARD_SIZE; index++) {
    let name: string;
    if (rng() < 0.3) {
      const handle = TRADER_HANDLES[Math.floor(rng() * TRADER_HANDLES.length)];
      handleUses[handle] = (handleUses[handle] || 0) + 1;
      name = handleUses[handle] > 1 ? handle + handleUses[handle] : handle;
    } else {
      name = randomAddress(rng);
    }
    // Two draws once picked a colour per trader; they stay so the seeded roster does not shift.
    rng();
    rng();
    const strength = Math.pow(0.962, index) * (0.8 + rng() * 0.4);
    const weeks: number[][] = [];
    for (let week = 0; week < liveWeek - 1; week++) {
      const weekFactor = 0.7 + rng() * 0.6;
      weeks.push(
        POINT_SOURCES.map((source) =>
          rng() < source.activeShare
            ? Math.round(source.weeklyPoints * strength * weekFactor * (0.4 + rng() * 1.2))
            : 0,
        ),
      );
    }
    const live = POINT_SOURCES.map((source) =>
      rng() < source.activeShare
        ? Math.round(source.liveScore * strength * (0.4 + rng() * 1.2))
        : 0,
    );
    roster.push({ name, you: false, weeks, live });
  }
  const yourWeeks: number[][] = [];
  for (let week = 0; week < liveWeek - 1; week++) {
    yourWeeks.push(
      (YOUR_WEEKLY_POINTS[week] || YOUR_WEEKLY_POINTS[YOUR_WEEKLY_POINTS.length - 1]).slice(),
    );
  }
  roster.push({ name: YOUR_HANDLE, you: true, weeks: yourWeeks, live: YOUR_LIVE_SCORES.slice() });
  rosters.set(liveWeek, roster);
  return roster;
}

export function seasonPoints(trader: PointsTrader): number[] {
  const totals = POINT_SOURCES.map(() => 0);
  trader.weeks.forEach((week) => {
    week.forEach((points, source) => {
      totals[source] += points;
    });
  });
  return totals;
}

/** A week number between 1 and the live week, or "all"; anything else becomes `fallback`. */
export function validPeriod(value: unknown, liveWeek: number, fallback: Period): Period {
  const period = typeof value === "string" && value ? value : fallback;
  if (period === "all") {
    return period;
  }
  const week = parseInt(period, 10);
  return week >= 1 && week <= liveWeek ? period : fallback;
}

/** What a trader earned per source in a period: scores for the live week, points otherwise. */
export function earningsIn(period: Period, liveWeek: number): (trader: PointsTrader) => number[] {
  return (trader) =>
    period === "all"
      ? seasonPoints(trader)
      : period === String(liveWeek)
        ? trader.live
        : trader.weeks[parseInt(period, 10) - 1] || POINT_SOURCES.map(() => 0);
}

/** Traders who earned anything in the period, best first. */
export function rankByTotal(
  roster: PointsTrader[],
  earnings: (trader: PointsTrader) => number[],
): RankedTrader[] {
  return roster
    .map((trader) => {
      const bySource = earnings(trader);
      return { trader, bySource, total: bySource.reduce((sum, value) => sum + value, 0), rank: 0 };
    })
    .filter((entry) => entry.total > 0)
    .sort((a, b) => b.total - a.total)
    .map((entry, index) => ({ ...entry, rank: index + 1 }));
}
