import { DAY_MS, seededRandom } from "@openfutures/core";
import { SEASON_START, YOUR_WEEKLY_POINTS } from "@/data/points";
import { formatDay } from "@/terminal/points/season";

const VIEW_WIDTH = 1000;
const VIEW_HEIGHT = 200;
const VIEW_PAD = 16;
const SEASON_START_DAY = Math.floor(SEASON_START / DAY_MS);

export interface DailyPoints {
  /** Points per day since the season started, up to today. */
  values: number[];
  /** Index of the first day of the live week, whose values are estimates. */
  firstEstimate: number;
  timeAt: (index: number) => number;
}

/** The signed-in trader's points per day: converted weeks split across their days, then estimates. */
export function dailyPoints(liveWeek: number, now: number): DailyPoints {
  const rng = seededRandom(9917);
  const today = Math.floor(now / DAY_MS);
  const weekTotals = YOUR_WEEKLY_POINTS.map((week) => week.reduce((sum, points) => sum + points, 0));
  const lastTotal = weekTotals.length ? weekTotals[weekTotals.length - 1] : 5000;
  const values: number[] = [];
  let firstEstimate = -1;
  for (let week = 0; week < liveWeek; week++) {
    const firstDay = SEASON_START_DAY + week * 7;
    const isLive = week === liveWeek - 1;
    const days = isLive ? Math.max(1, Math.min(7, today - firstDay + 1)) : 7;
    const weights: number[] = [];
    let weightSum = 0;
    for (let day = 0; day < 7; day++) {
      const isWeekend = (firstDay + day + 3) % 7 >= 5;
      const weight = (0.5 + rng()) * (isWeekend ? 0.72 : 1);
      weights.push(weight);
      weightSum += weight;
    }
    const weekTotal = isLive ? lastTotal * (1.04 + rng() * 0.22) : weekTotals[week] || lastTotal;
    for (let day = 0; day < days; day++) {
      if (isLive && firstEstimate < 0) {
        firstEstimate = values.length;
      }
      values.push(Math.round((weekTotal * weights[day]) / weightSum));
    }
  }
  return { values, firstEstimate, timeAt: (index) => (SEASON_START_DAY + index) * DAY_MS };
}

function average(values: number[]): number {
  return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0;
}

/** Percent change of the last 7 days' daily average against the 7 days before. */
export function weekOverWeekChange(values: number[]): number {
  const prior = average(values.slice(-14, -7));
  return prior ? (average(values.slice(-7)) / prior - 1) * 100 : 0;
}

function whole(value: number): string {
  return value.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 });
}

export interface RateChartOptions {
  daily: DailyPoints;
  /** Index of the hovered day, or -1. */
  hovered: number;
  onHover: (index: number | null) => void;
}

/** Geometry, axis labels and hover tooltip for the Points Per Day line chart. */
export function rateChart({ daily, hovered, onHover }: RateChartOptions) {
  const { values, firstEstimate, timeAt } = daily;
  const count = values.length;
  if (count < 2) {
    return { has: false as const };
  }
  let low = Math.min(...values);
  let high = Math.max(...values);
  const pad = (high - low || Math.abs(high) || 1) * 0.14;
  low -= pad;
  high += pad;
  const span = high - low || 1;
  const yOf = (value: number) => VIEW_PAD + (1 - (value - low) / span) * (VIEW_HEIGHT - 2 * VIEW_PAD);
  const percentY = (value: number) => ((yOf(value) / VIEW_HEIGHT) * 100).toFixed(2);
  const xOf = (index: number) => ((index / (count - 1)) * VIEW_WIDTH).toFixed(1);
  const line = "M" + values.map((value, i) => xOf(i) + " " + yOf(value).toFixed(1)).join(" L");
  const hover = hovered < 0 ? -1 : Math.max(0, Math.min(count - 1, hovered));
  const hoverX = hover < 0 ? 0 : (hover / (count - 1)) * 100;

  const roughStep = (high - low) / 3;
  const magnitude = Math.pow(10, Math.floor(Math.log(roughStep) / Math.LN10));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * magnitude).filter((s) => s >= roughStep)[0] || roughStep;
  const gridLines: { top: string; label: string }[] = [];
  for (let value = Math.ceil(low / step) * step; value <= high; value += step) {
    gridLines.push({ top: percentY(value), label: whole(value) });
  }
  let weekMarks = "";
  for (let index = 7; index < count; index += 7) {
    weekMarks += "M" + xOf(index) + " 0 L" + xOf(index) + " " + VIEW_HEIGHT + " ";
  }

  return {
    has: true as const,
    cls: "cp-ch " + (values[count - 1] >= values[0] ? "up" : "dn"),
    line,
    area: line + " L" + VIEW_WIDTH + " " + VIEW_HEIGHT.toFixed(1) + " L0 " + VIEW_HEIGHT.toFixed(1) + " Z",
    endY: percentY(values[count - 1]),
    gridLines,
    weekMarks,
    hasEstimate: firstEstimate >= 0,
    estimateLeft:
      firstEstimate >= 0
        ? ((Math.max(0, firstEstimate - 0.5) / (count - 1)) * 100).toFixed(2)
        : "100",
    isHovered: hover >= 0,
    hoverX: hoverX.toFixed(2),
    hoverY: hover < 0 ? "0" : percentY(values[hover]),
    tipSide: hoverX > 55 ? "tip-l" : "tip-r",
    tipDate:
      hover < 0 ? "" : formatDay(timeAt(hover)) + (firstEstimate >= 0 && hover >= firstEstimate ? " (est.)" : ""),
    tipValue: hover < 0 ? "" : whole(values[hover]),
    firstDay: formatDay(timeAt(0)),
    lastDay: formatDay(timeAt(count - 1)),
    move: (event: { currentTarget: Element; clientX: number }) => {
      const box = event.currentTarget.getBoundingClientRect();
      if (!box.width) {
        return;
      }
      const index = Math.round(((event.clientX - box.left) / box.width) * (count - 1));
      onHover(Math.max(0, Math.min(count - 1, index)));
    },
    leave: () => onHover(null),
  };
}
