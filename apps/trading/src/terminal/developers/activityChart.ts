import type { PointerEvent } from "react";
import { MONTHS } from "@openfutures/core";
import type { DevContext } from "@/terminal/developers/context";

export type Granularity = "d" | "w" | "m";

export interface ChartSeries {
  name: string;
  color: string;
  logo?: string;
  data: number[];
}

interface ChartMode {
  v: string;
  txt?: string;
  ic?: string;
  aria: string;
}

export interface ChartSpec {
  id: string;
  snap?: string;
  title: string;
  sub: string;
  help?: string;
  kind?: "lines";
  dates: number[];
  grans?: Granularity[];
  defGran?: Granularity;
  series: ChartSeries[];
  agg: "sum" | "avg" | "last";
  modes?: ChartMode[];
  zeroBase?: boolean;
  fmt?: (value: number) => string;
  fmtAxis?: (value: number) => string;
}

interface ChartState {
  acGran?: Record<string, Granularity>;
  acMode?: Record<string, string>;
  acOff?: Record<string, Record<string, boolean>>;
  acHov?: { id: string; i: number } | null;
}

interface Bucket {
  i0: number;
  i1: number;
  ms: number;
}

export const CALENDAR_ICON =
  "M7 3v4M17 3v4M4 9h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z";
export const BARS_ICON = "M6 20V13M12 20V5M18 20v-9";
const GRANULARITY_LABELS: Record<Granularity, string> = { d: "Daily", w: "Weekly", m: "Monthly" };
const PLOT_TOP = 6;
const PLOT_HEIGHT = 288;
const PLOT_WIDTH = 1000;

function formatTickDate(ms: number, granularity: Granularity): string {
  const date = new Date(ms);
  return granularity === "m"
    ? MONTHS[date.getUTCMonth()] + " " + date.getUTCFullYear()
    : MONTHS[date.getUTCMonth()] + " " + date.getUTCDate() + ", " + date.getUTCFullYear();
}

/** A round step that splits `span` into about four intervals. */
function niceStep(span: number): number {
  const magnitude = Math.pow(10, Math.floor(Math.log10(span / 4 || 1)));
  const scaled = span / 4 / magnitude;
  return (scaled < 1.5 ? 1 : scaled < 3 ? 2 : scaled < 7 ? 5 : 10) * magnitude;
}

function bucketDates(dates: number[], granularity: Granularity): Bucket[] {
  const buckets: Bucket[] = [];
  if (granularity === "w") {
    for (let index = dates.length - 1; index >= 0; index -= 7) {
      buckets.unshift({ i0: Math.max(0, index - 6), i1: index, ms: dates[Math.max(0, index - 6)] });
    }
  } else if (granularity === "m") {
    let current: (Bucket & { k: number }) | null = null;
    dates.forEach((ms, index) => {
      const date = new Date(ms);
      const monthKey = date.getUTCFullYear() * 12 + date.getUTCMonth();
      if (!current || current.k !== monthKey) {
        current = {
          k: monthKey,
          i0: index,
          i1: index,
          ms: Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1),
        };
        buckets.push(current);
      } else {
        current.i1 = index;
      }
    });
  } else {
    dates.forEach((ms, index) => buckets.push({ i0: index, i1: index, ms }));
  }
  if (buckets.length > 1 && granularity === "w" && buckets[0].i1 - buckets[0].i0 < 6) {
    buckets.shift();
  }
  if (
    buckets.length > 1 &&
    granularity === "m" &&
    new Date(dates[buckets[0].i0]).getUTCDate() > 1
  ) {
    buckets.shift();
  }
  return buckets;
}

/**
 * A stacked-bar or line chart card over daily series: granularity picker, value/share toggle,
 * legend that hides series, and a hover tooltip.
 */
export function buildActivityChart(ctx: DevContext, spec: ChartSpec) {
  const state = ctx.stateOf<ChartState>();
  const id = spec.id;
  const isLines = spec.kind === "lines";
  const grans = spec.grans || ["d", "w", "m"];
  let granularity = (state.acGran || {})[id] || spec.defGran || grans[0];
  if (grans.indexOf(granularity) < 0) {
    granularity = grans[0];
  }
  const modes =
    spec.modes ||
    (isLines
      ? []
      : [
          { v: "abs", ic: BARS_ICON, aria: "Values" },
          { v: "pct", txt: "%", aria: "Share of Total" },
        ]);
  const mode = (state.acMode || {})[id] || (modes[0] ? modes[0].v : "");
  const isShare = mode === "pct";
  const hidden = (state.acOff || {})[id] || {};
  const shown = spec.series.filter((series) => !hidden[series.name]);
  const buckets = bucketDates(spec.dates, granularity);
  const count = buckets.length;
  const format = spec.fmt || ((value: number) => String(value));
  const formatAxis = spec.fmtAxis || format;

  const aggregate = (values: number[]) =>
    spec.agg === "sum"
      ? values.reduce((sum, value) => sum + value, 0)
      : spec.agg === "avg"
        ? values.reduce((sum, value) => sum + value, 0) / (values.length || 1)
        : values[values.length - 1];
  const values = shown.map((series) =>
    buckets.map((bucket) => aggregate(series.data.slice(bucket.i0, bucket.i1 + 1))),
  );
  if (isShare) {
    for (let index = 0; index < count; index++) {
      const total = values.reduce((sum, row) => sum + row[index], 0) || 1;
      values.forEach((row) => {
        row[index] = (row[index] / total) * 100;
      });
    }
  }

  let low = 0;
  let high = 0;
  if (isLines) {
    low = Infinity;
    high = -Infinity;
    values.forEach((row) =>
      row.forEach((value) => {
        low = Math.min(low, value);
        high = Math.max(high, value);
      }),
    );
    if (!isFinite(low)) {
      low = 0;
      high = 1;
    }
    if (spec.zeroBase === false) {
      const pad = (high - low) * 0.12 || Math.abs(high) * 0.1 || 1;
      low -= pad;
      high += pad;
    } else {
      low = Math.min(low, 0);
    }
  } else {
    for (let index = 0; index < count; index++) {
      high = Math.max(
        high,
        values.reduce((sum, row) => sum + row[index], 0),
      );
    }
  }
  const step = isShare ? 25 : niceStep(high - low || 1);
  const axisLow = isShare ? 0 : Math.floor(low / step) * step;
  const axisHigh = isShare ? 100 : Math.ceil((high * (isLines ? 1 : 1.04)) / step) * step || step;
  const yOf = (value: number) =>
    PLOT_TOP + ((axisHigh - value) / (axisHigh - axisLow || 1)) * PLOT_HEIGHT;
  const slot = PLOT_WIDTH / (count || 1);
  const xOf = (index: number) =>
    isLines
      ? count > 1
        ? (index / (count - 1)) * PLOT_WIDTH
        : PLOT_WIDTH / 2
      : (index + 0.5) * slot;

  const paths: { d: string; fill: string; stroke: string; sw: string; op: string }[] = [];
  if (isLines) {
    values.forEach((row, seriesIndex) => {
      let d = "";
      row.forEach((value, index) => {
        d += (index ? "L" : "M") + xOf(index).toFixed(1) + " " + yOf(value).toFixed(1);
      });
      paths.push({ d, fill: "none", stroke: shown[seriesIndex].color, sw: "1.8", op: "1" });
    });
  } else {
    const stacked = new Array<number>(count).fill(0);
    const gap = count > 120 ? 0.18 : count > 40 ? 0.22 : 0.3;
    values.forEach((row, seriesIndex) => {
      let d = "";
      row.forEach((value, index) => {
        if (value > 0) {
          const bottom = yOf(stacked[index]);
          const top = yOf(stacked[index] + value);
          d +=
            "M" +
            (index * slot + (slot * gap) / 2).toFixed(2) +
            " " +
            bottom.toFixed(2) +
            "V" +
            top.toFixed(2) +
            "H" +
            ((index + 1) * slot - (slot * gap) / 2).toFixed(2) +
            "V" +
            bottom.toFixed(2) +
            "Z";
          stacked[index] += value;
        }
      });
      paths.push({
        d: d || "M0 0",
        fill: shown[seriesIndex].color,
        stroke: "none",
        sw: "0",
        op: "0.92",
      });
    });
  }

  const yTicks: { y: string; label: string }[] = [];
  for (let tick = axisLow; tick <= axisHigh + step * 1e-6; tick += step) {
    yTicks.push({
      y: (yOf(tick) / 3).toFixed(2),
      label: isShare
        ? Math.round(tick) + "%"
        : Math.abs(tick) < step * 1e-6
          ? isLines
            ? formatAxis(0)
            : "0"
          : String(formatAxis(tick))
              .replace(/\.00(?=[KMBT])/, "")
              .replace(/(\.\d)0(?=[KMBT])/, "$1"),
    });
  }

  const xTicks: { x: string; label: string; cls: string }[] = [];
  const tickCount = count >= 9 ? 9 : count >= 5 ? 5 : count;
  for (let tick = 0; tick < tickCount; tick++) {
    const index = tickCount > 1 ? Math.round(((count - 1) * tick) / (tickCount - 1)) : 0;
    const edge = tick === 0 ? "first" : tick === tickCount - 1 ? "last" : "";
    const weight =
      tickCount === 9
        ? tick % 4 === 0
          ? " t4"
          : tick % 2 === 0
            ? " t2"
            : " t1"
        : tickCount === 5
          ? tick % 2 === 0
            ? " t4"
            : " t2"
          : " t4";
    xTicks.push({
      x: (xOf(index) / 10).toFixed(2),
      label: formatTickDate(buckets[index].ms, granularity),
      cls: edge + weight,
    });
  }

  const hover = state.acHov;
  const hovered = hover && hover.id === id && hover.i < count ? hover.i : null;
  let tip: {
    show: boolean;
    left: string;
    side: string;
    date: string;
    total: string;
    rows: { name: string; color: string; raw: number; val: string }[];
  } = { show: false, left: "", side: "", date: "", total: "", rows: [] };
  if (hovered != null) {
    const rows = shown
      .map((series, seriesIndex) => ({
        name: series.name,
        color: series.color,
        raw: values[seriesIndex][hovered],
        val: isShare
          ? values[seriesIndex][hovered].toFixed(1) + "%"
          : format(values[seriesIndex][hovered]),
      }))
      .sort((a, b) => b.raw - a.raw);
    const total = rows.reduce((sum, row) => sum + row.raw, 0);
    const left = xOf(hovered) / 10;
    tip = {
      show: true,
      left: left.toFixed(2),
      side: left > 55 ? "mwTip-l" : "mwTip-r",
      date:
        (granularity === "w" ? "Week of " : "") + formatTickDate(buckets[hovered].ms, granularity),
      total: isLines ? "" : isShare ? "100%" : format(total),
      rows,
    };
  }

  const patchFor = (key: "acGran" | "acMode", value: string) => ({
    acHov: null,
    [key]: { ...ctx.latestOf<ChartState>()[key], [id]: value },
  });
  const granDropdownId = "acg-" + id;
  const granOpen = ctx.state.ddOpen === granDropdownId;
  const granChoices = grans.map((value) => ({ v: value, label: GRANULARITY_LABELS[value] }));
  const granCurrent = granChoices.find((choice) => choice.v === granularity) || granChoices[0];

  return {
    id,
    snap: spec.snap || id,
    title: spec.title,
    sub: spec.sub,
    help: spec.help || spec.sub,
    isLines,
    paths,
    yTicks,
    xTicks,
    tip,
    hasBand: hovered != null && !isLines,
    bandX: hovered == null ? "0" : (hovered * slot).toFixed(2),
    bandW: slot.toFixed(2),
    hasGran: grans.length > 1,
    gran: {
      label: "Granularity",
      ic: CALENDAR_ICON,
      cur: granCurrent.label,
      open: granOpen,
      openStr: granOpen ? ("true" as const) : ("false" as const),
      btnCls: "dd-btn ac-btn" + (granOpen ? " is-open" : ""),
      toggle: () => ctx.setState({ ddOpen: granOpen ? null : granDropdownId }),
      close: () => ctx.setState({ ddOpen: null }),
      opts: granChoices.map((choice) => {
        const selected = choice.v === granularity;
        return {
          label: choice.label,
          cls: "dd-opt" + (selected ? " is-on" : ""),
          sel: selected ? ("true" as const) : ("false" as const),
          pick: () => ctx.setState({ ddOpen: null, ...patchFor("acGran", choice.v) }),
        };
      }),
    },
    hasModes: modes.length > 1,
    modes: {
      label: "Display",
      items: modes.map((item) => {
        const selected = item.v === mode;
        return {
          ic: item.ic || "",
          hasIc: !!item.ic,
          txt: item.txt || "",
          hasTxt: !!item.txt,
          aria: item.aria || item.txt || "",
          cls: selected ? "is-on" : "",
          pressed: selected ? ("true" as const) : ("false" as const),
          pick: () => ctx.setState(patchFor("acMode", item.v)),
        };
      }),
    },
    legend: spec.series.map((series) => {
      const off = !!hidden[series.name];
      return {
        name: series.name,
        color: series.color,
        logo: series.logo || "",
        hasLogo: !!series.logo,
        noLogo: !series.logo,
        cls: "ac-lgi" + (off ? " is-off" : ""),
        pressed: off ? ("false" as const) : ("true" as const),
        toggle: () => {
          const allHidden = { ...ctx.latestOf<ChartState>().acOff };
          const chartHidden = { ...allHidden[id], [series.name]: !off };
          if (!spec.series.every((each) => chartHidden[each.name])) {
            allHidden[id] = chartHidden;
            ctx.setState({ acOff: allHidden, acHov: null });
          }
        },
      };
    }),
    move: (event: PointerEvent<HTMLElement>) => {
      const box = event.currentTarget.getBoundingClientRect();
      const fraction = Math.max(0, Math.min(0.9999, (event.clientX - box.left) / box.width));
      const index = isLines ? Math.round(fraction * (count - 1)) : Math.floor(fraction * count);
      const current = ctx.latestOf<ChartState>().acHov;
      if (!current || current.id !== id || current.i !== index) {
        ctx.setState({ acHov: { id, i: index } });
      }
    },
    leave: (event?: PointerEvent<HTMLElement>) => {
      if (event && event.pointerType === "touch") {
        return;
      }
      if (ctx.latestOf<ChartState>().acHov) {
        ctx.setState({ acHov: null });
      }
    },
  };
}

export type ActivityChart = ReturnType<typeof buildActivityChart>;
