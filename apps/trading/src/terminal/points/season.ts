import { DAY_MS, MONTHS } from "@openfutures/core";
import { SEASON_START } from "@/data/points";

const WEEK_MS = 7 * DAY_MS;

export interface PointsWeek {
  /** 1 for the first week of the season. */
  number: number;
  /** Monday 00:00 UTC. */
  start: number;
  /** The following Monday 00:00 UTC, when scores convert into points. */
  end: number;
}

export function weekAt(now: number): PointsWeek {
  const date = new Date(now);
  const midnight = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
  const start = midnight - ((date.getUTCDay() + 6) % 7) * DAY_MS;
  return {
    number: Math.max(1, Math.floor((start - SEASON_START) / WEEK_MS) + 1),
    start,
    end: start + WEEK_MS,
  };
}

/** "Oct 5" */
export function formatDay(time: number): string {
  const date = new Date(time);
  return MONTHS[date.getUTCMonth()] + " " + date.getUTCDate();
}

/** Rounded, with thousands separators: 645210.4 becomes "645,210". */
export function formatCount(value: number): string {
  return String(Math.round(value)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

/** "6d 11h" while a day or more remains, then "11h 20m". */
export function formatTimeLeft(ms: number): string {
  const left = Math.max(0, ms);
  const days = Math.floor(left / DAY_MS);
  const hours = Math.floor((left % DAY_MS) / 3_600_000);
  const minutes = Math.floor((left % 3_600_000) / 60_000);
  return days > 0 ? days + "d " + hours + "h" : hours + "h " + minutes + "m";
}
