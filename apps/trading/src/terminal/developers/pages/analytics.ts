import type { MouseEvent } from "react";
import { DAY_MS, formatCompact, hashString, parseCompact, seededRandom } from "@openfutures/core";
import { LOGOS } from "@/assets/logos";
import { HOUR_MS, USER_HANDLES } from "@/data/developers";
import { MARKETS } from "@/data/markets";
import { SPOT_MARKETS } from "@/data/spot";
import { faceAvatar } from "@/lib/faceAvatar";
import { saveNodeSnapshot } from "@/lib/snapshot";
import {
  BARS_ICON,
  buildActivityChart,
  type ActivityChart,
  type ChartSeries,
  type ChartSpec,
  type Granularity,
} from "@/terminal/developers/activityChart";
import type { DevContext } from "@/terminal/developers/context";
import {
  formatDay,
  formatInt,
  formatMoney,
  formatSignedPercent,
} from "@/terminal/developers/format";

type AnalyticsTab = "trading" | "revenue" | "traders" | "execution";
type ProductFilter = "all" | "perps" | "spot" | "stocks" | "gold" | "fx";

interface AnalyticsState {
  dvAnTab?: AnalyticsTab;
  dvAnRange?: string;
  dvAnCmp?: boolean;
  dvAnProd?: ProductFilter;
  theme?: string;
}

interface Kpi {
  label: string;
  help: string;
  value: string;
  chg: string;
  chgCls: string;
  sub: string;
  has: boolean;
}

const PRODUCTS: [id: Exclude<ProductFilter, "all">, name: string, share: number][] = [
  ["perps", "Perps", 0.62],
  ["spot", "Spot", 0.24],
  ["stocks", "Stocks", 0.08],
  ["gold", "Gold", 0.04],
  ["fx", "FX", 0.02],
];
const ASSET_CLASSES: [name: string, share: number][] = [
  ["Crypto", 0.7],
  ["Stocks", 0.12],
  ["Indices", 0.08],
  ["Commodities", 0.06],
  ["Forex", 0.04],
];
const RANGE_DAYS: Record<string, number> = { 7: 7, 30: 30, 90: 90, 365: 365 };
const LIGHT_PALETTE = ["#111111", "#3b6ff6", "#8fb0ff", "#8b8b88", "#c9c9c7"];
const DARK_PALETTE = ["#f5f5f4", "#3b6ff6", "#8fb0ff", "#8b8b88", "#4c4c4a"];
const LONG_COLOR = "#d7303a";
const COHORT_WEEKS = 8;
const TOP_TRADERS = 8;

const usd = (value: number) => "$" + formatCompact(value);

function snapshotCard(ctx: DevContext) {
  return (event: MouseEvent<HTMLButtonElement>) => {
    const button = event.currentTarget;
    const card = button.closest(".snap-card");
    if (!card) {
      return;
    }
    button.disabled = true;
    ctx.showToast("Rendering a 4K snapshot…");
    saveNodeSnapshot(
      card,
      "openfutures-" + (card.getAttribute("data-snap") || "chart") + ".png",
      null,
      (isSaved: boolean, errorMessage?: string) => {
        button.disabled = false;
        ctx.showToast(
          isSaved ? "Snapshot saved." : errorMessage || "This browser blocked the snapshot.",
        );
      },
    );
  };
}

/** Deep dives into trading, revenue, traders and execution. */
export function buildAnalyticsPage(ctx: DevContext) {
  const state = ctx.stateOf<AnalyticsState>();
  const an = ctx.page === "analytics" ? analyticsModel(ctx, state) : null;

  const mkts = ctx.sortCells("anm", an?.mkts || [], [
    ["Market", "sym"],
    ["Product", "prod"],
    ["Volume (USD)", "vol", -1],
    ["Trades", "trades", -1],
    ["Traders", "traders", -1],
    ["Fees (USD)", "fees", -1],
    ["Change (%)", "chg", -1],
  ]);
  const top = ctx.sortCells("ant", an?.top || [], [
    ["Trader", "handle"],
    ["Fees Paid (USD)", "fees", -1],
    ["Share of Revenue (%)", "share", -1],
    ["Products", "prods"],
    ["Last Active", "last", -1],
  ]);
  const vens = ctx.sortCells("ven", an?.vens || [], [
    ["Venue", "name"],
    ["Share (%)", "share", -1],
    ["Fill Rate (%)", "fill", -1],
    ["Partial Fills (%)", "partial", -1],
    ["Slippage, p50 (bps)", "slip"],
    ["Latency, p50 (ms)", "lat"],
  ]);
  const src = ctx.sortCells("src", an?.src || [], [
    ["Source", "src"],
    ["Signups", "signups", -1],
    ["Funded (%)", "funded", -1],
    ["Revenue (USD)", "rev", -1],
  ]);

  return { an: an && { ...an, mkts, top, vens, src } };
}

function analyticsModel(ctx: DevContext, state: AnalyticsState) {
  const { env, isLive, setState } = ctx;
  const tab = state.dvAnTab || "trading";
  const range = state.dvAnRange || "30";
  const days = RANGE_DAYS[range] || 30;
  const compare = state.dvAnCmp !== false;
  const product = state.dvAnProd || "all";
  const palette = state.theme === "light" ? LIGHT_PALETTE : DARK_PALETTE;
  const scale = ctx.moneyScale;
  const productShare =
    product === "all" ? 1 : (PRODUCTS.find((entry) => entry[0] === product) || [0, 0, 1])[2];
  const seriesLength = days * 2;
  const today = Math.floor(ctx.state.now / DAY_MS) * DAY_MS;
  const dates: number[] = [];
  for (let day = 0; day < days; day++) {
    dates.push(today - (days - 1 - day) * DAY_MS);
  }
  const inProduct = (id: string) => product === "all" || id === product;

  /** Two ranges of seeded daily values ending exactly at `end`: a drift plus a random walk. */
  const walk = (key: string, end: number, drift: number, noise: number, spikes?: boolean) => {
    const rng = seededRandom(hashString("an" + env + key));
    const values = new Array<number>(seriesLength);
    const steps: number[] = [];
    let level = 0;
    for (let index = 0; index < seriesLength; index++) {
      level += (rng() - 0.5) * noise;
      steps.push(level);
    }
    for (let index = 0; index < seriesLength; index++) {
      const back = seriesLength - 1 - index;
      let factor = Math.exp(-back * drift + steps[index] - steps[seriesLength - 1]);
      if (spikes && rng() < 0.05) {
        factor *= 1.6 + rng() * 1.8;
      }
      values[index] = end * factor;
    }
    values[seriesLength - 1] = end;
    return values;
  };
  const current = (values: number[]) => values.slice(-days);
  const previous = (values: number[]) => values.slice(0, days);
  const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);
  const mean = (values: number[]) => (values.length ? sum(values) / values.length : 0);
  const addUp = (rows: number[][]) => {
    const totals = new Array<number>(seriesLength).fill(0);
    rows.forEach((row) =>
      row.forEach((value, index) => {
        totals[index] += value;
      }),
    );
    return totals;
  };
  const change = (now: number, before: number, lowerIsBetter?: boolean) => {
    if (!compare || !before) {
      return { chg: "", chgCls: "", sub: "", has: false };
    }
    const percent = (now / before - 1) * 100;
    return {
      chg: formatSignedPercent(percent),
      chgCls: (lowerIsBetter ? percent <= 0 : percent >= 0) ? "up" : "down",
      sub: "vs previous " + (days === 365 ? "year" : days + " days"),
      has: true,
    };
  };
  const kpi = (
    label: string,
    help: string,
    value: string,
    delta: ReturnType<typeof change>,
  ): Kpi => ({ label, help, value, ...delta });
  const rangeText = days === 365 ? "the last year" : "the last " + days + " days";
  const defaultGranularity: Granularity = days >= 90 ? "w" : "d";
  const granularities: Granularity[] =
    days >= 365 ? ["w", "m"] : days >= 90 ? ["d", "w", "m"] : days >= 30 ? ["d", "w"] : ["d"];
  const card = (spec: Omit<ChartSpec, "dates">) =>
    buildActivityChart(ctx, {
      dates,
      grans: granularities,
      defGran: defaultGranularity,
      ...spec,
      id: "an-" + spec.id + "-" + range + "-" + product,
      series: spec.series.map((series) => ({ ...series, data: current(series.data) })),
    });
  const byProduct = (key: string, end: number, drift: number, noise: number): ChartSeries[] =>
    PRODUCTS.filter((entry) => inProduct(entry[0])).map(([id, name, share], index) => ({
      name,
      color: palette[index % palette.length],
      data: walk(key + id, end * share * scale, drift, noise),
    }));

  const productVolumes = PRODUCTS.map(([id, , share]) =>
    walk("vol" + id, 22e6 * share, 0.0022, 0.14),
  );
  const volume = addUp(productVolumes.filter((_, index) => inProduct(PRODUCTS[index][0]))).map(
    (value) => value * scale,
  );
  const trades = volume.map((value, index) => value / (380 + 60 * Math.sin(index / 9)));
  const activeTraders = walk(
    "act",
    (isLive ? 2841 : 38) * (product === "all" ? 1 : Math.max(0.15, productShare * 1.4)),
    0.0016,
    0.08,
  );
  const fees = volume.map((value, index) => value * (42e-5 + 3e-5 * Math.sin(index / 17)));
  const deposits = walk("dep", 19e5 * scale * productShare, 0.0018, 0.35, true);
  const withdrawals = walk("wd", 145e4 * scale * productShare, 0.0016, 0.35, true);

  const pill = <Id extends string>(
    entries: [Id, string][],
    selected: string,
    pick: (id: Id) => void,
  ) =>
    entries.map(([id, label]) => {
      const on = selected === id;
      return {
        label,
        cls: on ? "is-on" : "",
        pressed: on ? ("true" as const) : ("false" as const),
        pick: () => pick(id),
      };
    });

  const model = {
    tab,
    isTrading: tab === "trading",
    isRevenue: tab === "revenue",
    isTraders: tab === "traders",
    isExecution: tab === "execution",
    rangeTxt: rangeText,
    tabs: pill<AnalyticsTab>(
      [
        ["trading", "Trading"],
        ["revenue", "Revenue"],
        ["traders", "Traders"],
        ["execution", "Execution"],
      ],
      tab,
      (id) => setState({ dvAnTab: id, acHov: null }),
    ),
    ranges: pill(
      [
        ["7", "7D"],
        ["30", "30D"],
        ["90", "90D"],
        ["365", "1Y"],
      ],
      range,
      (id) => setState({ dvAnRange: id, acHov: null }),
    ),
    prod: ctx.dropdown<ProductFilter>(
      "dv-an-prod",
      "Product",
      [
        { v: "all", label: "All Products" },
        ...PRODUCTS.map(([id, name]) => ({ v: id, label: name })),
      ],
      product,
      (picked) => setState({ dvAnProd: picked, acHov: null }),
    ),
    cmp: ctx.switchState(compare),
    toggleCmp: () => setState({ dvAnCmp: !compare }),
    snap: snapshotCard(ctx),
    kpis: [] as Kpi[],
    cards: [] as ActivityChart[],
    mkts: [] as {
      raw: number;
      sym: string;
      name: string;
      logo: string;
      prod: string;
      vol: string;
      trades: string;
      traders: string;
      fees: string;
      chg: string;
      chgCls: string;
    }[],
    noMkts: false,
    top: [] as {
      handle: string;
      av: string;
      fees: string;
      share: string;
      prods: string;
      last: string;
    }[],
    topShare: "",
    funnel: [] as { label: string; n: string; pct: string; w: string; step: string }[],
    coh: [] as { week: string; size: string; cells: { v: string; bg: string; cls: string }[] }[],
    cohHead: [] as { w: string }[],
    src: [] as { src: string; signups: string; funded: string; rev: string }[],
    slip: [] as { size: string; p50: string; p95: string; w50: string; w95: string }[],
    vens: [] as {
      raw: number;
      name: string;
      logo: string;
      share: string;
      fill: string;
      partial: string;
      slip: string;
      lat: string;
    }[],
    hasCards: false,
  };

  if (tab === "trading") {
    const perpProducts = PRODUCTS.filter((entry) => entry[0] !== "spot" && inProduct(entry[0]));
    const openInterest = addUp(
      perpProducts.map(([id, , share]) => walk("oi" + id, 61e5 * share * scale, 0.0014, 0.05)),
    );
    const volumeNow = sum(current(volume));
    const volumeBefore = sum(previous(volume));
    const tradesNow = sum(current(trades));
    const tradesBefore = sum(previous(trades));
    const openInterestNow = current(openInterest)[days - 1] || 0;
    const openInterestBefore = previous(openInterest)[days - 1] || 0;
    model.kpis = [
      kpi(
        "Volume (USD)",
        "Notional your users traded in " + rangeText + ".",
        formatInt(volumeNow),
        change(volumeNow, volumeBefore),
      ),
      kpi(
        "Trades",
        "Filled orders, including partial fills.",
        formatInt(tradesNow),
        change(tradesNow, tradesBefore),
      ),
      kpi(
        "Avg Trade Size (USD)",
        "Volume divided by trades.",
        formatInt(volumeNow / (tradesNow || 1)),
        change(volumeNow / (tradesNow || 1), volumeBefore / (tradesBefore || 1)),
      ),
      kpi(
        "Open Interest (USD)",
        "Open perpetual positions at the end of the range. Spot has none.",
        formatInt(openInterestNow),
        change(openInterestNow, openInterestBefore),
      ),
    ];
    model.cards = [
      card({
        id: "vp",
        title: "Volume by Product (USD)",
        sub: "Notional traded, by product.",
        series: byProduct("vol", 22e6, 0.0022, 0.14),
        agg: "sum",
        fmt: usd,
      }),
      card({
        id: "vc",
        title: "Volume by Asset Class (USD)",
        sub: "Notional traded, by what the market tracks.",
        series: ASSET_CLASSES.map(([name, share], index) => ({
          name,
          color: palette[index],
          data: walk("vc" + name, 22e6 * share * scale * productShare, 0.0022, 0.16),
        })),
        agg: "sum",
        fmt: usd,
      }),
      card({
        id: "oi",
        title: "Open Interest (USD)",
        sub: "Open perpetual positions, by product. Spot has none.",
        series: perpProducts.map(([id, name, share], index) => ({
          name,
          color: palette[index],
          data: walk("oi" + id, 61e5 * share * scale, 0.0014, 0.05),
        })),
        agg: "last",
        fmt: usd,
      }),
      card({
        id: "lq",
        title: "Liquidations (USD)",
        sub: "Positions closed by force, longs and shorts.",
        series: [
          {
            name: "Longs",
            color: LONG_COLOR,
            data: walk("lql", 21e4 * scale * productShare, 0.001, 0.2, true),
          },
          {
            name: "Shorts",
            color: palette[0],
            data: walk("lqs", 17e4 * scale * productShare, 0.001, 0.2, true),
          },
        ],
        agg: "sum",
        fmt: usd,
      }),
    ];
    const marketProduct = (market: { cat: string; sym: string }) =>
      market.cat === "Stocks" || market.cat === "Indices"
        ? "Stocks"
        : market.cat === "Forex"
          ? "FX"
          : market.sym === "XAU"
            ? "Gold"
            : "Spot";
    const candidates = [
      ...MARKETS.slice(0, 6).map((market) => ({ market, suffix: "-PERP", prod: "Perps" })),
      ...SPOT_MARKETS.filter((market) => market.cat !== "Crypto")
        .slice(0, 4)
        .map((market) => ({ market, suffix: "/USDC", prod: marketProduct(market) })),
    ];
    const rng = seededRandom(hashString("anmk" + env + range));
    model.mkts = candidates
      .filter((candidate) => product === "all" || candidate.prod.toLowerCase() === product)
      .map(({ market, suffix, prod }) => {
        const marketVolume = parseCompact(market.vol) * days * 0.012 * scale * (0.6 + rng() * 0.8);
        const marketChange = (rng() - 0.35) * 60;
        return {
          raw: marketVolume,
          sym: market.sym + suffix,
          name: market.name,
          logo: LOGOS[market.sym.toLowerCase()],
          prod,
          vol: formatInt(marketVolume),
          trades: formatInt(marketVolume / 420),
          traders: formatInt(marketVolume / 9800 + 3),
          fees: formatInt(marketVolume * 42e-5),
          chg: compare ? (marketChange >= 0 ? "+" : "-") + Math.abs(marketChange).toFixed(1) : "-",
          chgCls: marketChange >= 0 ? "up" : "down",
        };
      })
      .sort((a, b) => b.raw - a.raw)
      .slice(0, 8);
    model.noMkts = model.mkts.length === 0;
  } else if (tab === "revenue") {
    const revenueNow = sum(current(fees));
    const revenueBefore = sum(previous(fees));
    const tradersNow = mean(current(activeTraders));
    const tradersBefore = mean(previous(activeTraders));
    const netDepositsNow = sum(current(deposits)) - sum(current(withdrawals));
    const netDepositsBefore = sum(previous(deposits)) - sum(previous(withdrawals));
    model.kpis = [
      kpi(
        "Net Revenue (USD)",
        "Your fee share after the UltraFinance fee and venue fees.",
        formatInt(revenueNow),
        change(revenueNow, revenueBefore),
      ),
      kpi(
        "Take Rate (bps)",
        "Your net revenue as a share of volume.",
        ((revenueNow / (sum(current(volume)) || 1)) * 1e4).toFixed(2),
        change(
          revenueNow / (sum(current(volume)) || 1),
          revenueBefore / (sum(previous(volume)) || 1),
        ),
      ),
      kpi(
        "Revenue Per Trader (USD)",
        "Net revenue divided by average daily active traders.",
        formatMoney(revenueNow / (tradersNow || 1)),
        change(revenueNow / (tradersNow || 1), revenueBefore / (tradersBefore || 1)),
      ),
      kpi(
        "Net Deposits (USD)",
        "Deposits minus withdrawals.",
        (netDepositsNow >= 0 ? "" : "-") + formatInt(Math.abs(netDepositsNow)),
        change(Math.abs(netDepositsNow), Math.abs(netDepositsBefore)),
      ),
    ];
    model.cards = [
      card({
        id: "rp",
        title: "Net Revenue by Product (USD)",
        sub: "Your fee share, by product.",
        series: byProduct("rev", 9200, 0.0024, 0.16),
        agg: "sum",
        fmt: usd,
      }),
      card({
        id: "fs",
        title: "Fee Split (USD)",
        sub: "Every fee your users paid, by who keeps it.",
        series: [
          { name: "Your Fee", color: palette[1], data: fees },
          { name: "UltraFinance fee", color: palette[0], data: fees.map((value) => value * 0.42) },
          {
            name: "Venue Fees",
            color: palette[3],
            data: fees.map((value, index) => value * (0.7 + 0.08 * Math.sin(index / 11))),
          },
        ],
        agg: "sum",
        fmt: usd,
      }),
      card({
        id: "dw",
        kind: "lines",
        title: "Deposits and Withdrawals (USD)",
        sub: "Money moving in and out of your app.",
        series: [
          { name: "Deposits", color: palette[1], data: deposits },
          { name: "Withdrawals", color: palette[0], data: withdrawals },
        ],
        agg: "sum",
        fmt: usd,
        fmtAxis: usd,
      }),
      card({
        id: "tr",
        kind: "lines",
        title: "Take Rate by Product (bps)",
        sub: "Net revenue as a share of volume, by product.",
        help: "Changes you make to fees show up here.",
        series: PRODUCTS.filter((entry) => inProduct(entry[0])).map(([id, name], index) => ({
          name,
          color: palette[index],
          data: walk("tr" + id, [4.2, 6.5, 5.1, 3.8, 2.6][index], 0, 0.05),
        })),
        agg: "avg",
        zeroBase: false,
        fmt: (value) => value.toFixed(2),
        fmtAxis: (value) => value.toFixed(1),
      }),
    ];
    const rng = seededRandom(hashString("antt" + env + range));
    const top: typeof model.top = [];
    let remaining = 1;
    for (let index = 0; index < TOP_TRADERS; index++) {
      const share = remaining * (0.16 + rng() * 0.1);
      remaining -= share;
      const handle =
        USER_HANDLES[Math.floor(rng() * USER_HANDLES.length)] + "." + (10 + Math.floor(rng() * 89));
      top.push({
        handle,
        av: faceAvatar(handle),
        fees: formatMoney(revenueNow * share),
        share: (share * 100).toFixed(1),
        prods: ["Perps", "Perps, Spot", "Spot", "Perps, Stocks", "Perps, Spot, Gold"][
          Math.floor(rng() * 5)
        ],
        last: ctx.ago(ctx.minuteNow - Math.floor(rng() * 72) * HOUR_MS),
      });
    }
    model.top = top;
    model.topShare =
      ((1 - remaining) * 100).toFixed(0) + "% of your revenue comes from these 8 traders";
  } else if (tab === "traders") {
    const newTraders = walk(
      "new",
      (isLive ? 96 : 4) * Math.max(0.2, productShare * 1.3),
      0.0018,
      0.2,
    );
    const returning = activeTraders.map((value) => value * 0.78);
    const reactivated = activeTraders.map((value) => value * 0.06);
    const newNow = sum(current(newTraders));
    const newBefore = sum(previous(newTraders));
    const activeNow = mean(current(activeTraders));
    const activeBefore = mean(previous(activeTraders));
    model.kpis = [
      kpi(
        "Active Traders",
        "Average traders per day who placed an order.",
        formatInt(activeNow),
        change(activeNow, activeBefore),
      ),
      kpi(
        "New Traders",
        "People who placed their first order in " + rangeText + ".",
        formatInt(newNow),
        change(newNow, newBefore),
      ),
      kpi(
        "Funded Rate (%)",
        "Signups who made a deposit.",
        (isLive ? 61.4 : 47.2).toFixed(1),
        change(isLive ? 61.4 : 47.2, isLive ? 58.9 : 49),
      ),
      kpi(
        "Week 4 Retention (%)",
        "Traders still trading four weeks after their first order.",
        (isLive ? 38.2 : 29.5).toFixed(1),
        change(isLive ? 38.2 : 29.5, isLive ? 35.7 : 31.1),
      ),
    ];
    model.cards = [
      card({
        id: "at",
        title: "Active Traders",
        sub: "Traders per day, by whether they are new, returning or back after a month away.",
        series: [
          { name: "Returning", color: palette[0], data: returning },
          { name: "New", color: palette[1], data: newTraders },
          { name: "Reactivated", color: palette[3], data: reactivated },
        ],
        agg: "avg",
        fmt: (value) => formatInt(value),
      }),
    ];
    const signups = ((isLive ? 4120 : 64) * Math.max(0.2, productShare * 1.3) * days) / 30;
    const steps: [label: string, share: number][] = [
      ["Signed Up", 1],
      ["Wallet Created", 0.91],
      ["Funded", isLive ? 0.614 : 0.472],
      ["First Trade", isLive ? 0.52 : 0.39],
      ["Fifth Trade", isLive ? 0.31 : 0.2],
    ];
    model.funnel = steps.map(([label, share], index) => ({
      label,
      n: formatInt(signups * share),
      pct: (share * 100).toFixed(1),
      w: (share * 100).toFixed(1),
      step: index
        ? ((share / steps[index - 1][1]) * 100).toFixed(0) + "% of previous"
        : "Everyone Who Signed Up",
    }));
    const cohortRng = seededRandom(hashString("ancoh" + env));
    const cohorts: typeof model.coh = [];
    for (let week = 0; week < COHORT_WEEKS; week++) {
      const start = ctx.minuteNow - (week + 1) * 7 * DAY_MS;
      const cells: { v: string; bg: string; cls: string }[] = [];
      let retained = 1;
      for (let later = 0; later < COHORT_WEEKS; later++) {
        if (later > week) {
          cells.push({ v: "", bg: "transparent", cls: "dv-hm-c is-none" });
          continue;
        }
        if (later) {
          retained *= later === 1 ? 0.55 + cohortRng() * 0.08 : 0.86 + cohortRng() * 0.06;
        }
        const percent = retained * 100;
        cells.push({
          v: later ? percent.toFixed(0) : "100",
          bg: "color-mix(in srgb, #3b6ff6 " + Math.round(8 + percent * 0.62) + "%, transparent)",
          cls: "dv-hm-c" + (percent > 55 ? " hi" : ""),
        });
      }
      cohorts.push({
        week: formatDay(start).replace(/, \d{4}$/, ""),
        size: formatInt((isLive ? 920 : 14) * (0.8 + cohortRng() * 0.4)),
        cells,
      });
    }
    model.coh = cohorts;
    model.cohHead = Array.from({ length: COHORT_WEEKS }, (_, week) => ({ w: "W" + week }));
    const sourceRng = seededRandom(hashString("ansrc" + env + range));
    model.src = (
      [
        ["Direct", 0.34],
        ["Referral Codes", 0.27],
        ["X", 0.16],
        ["Search", 0.13],
        ["Partners", 0.1],
      ] as const
    ).map(([source, share]) => {
      const count = signups * share;
      return {
        src: source,
        signups: formatInt(count),
        funded: (40 + sourceRng() * 35).toFixed(1),
        rev: formatInt(count * (6 + sourceRng() * 14) * (isLive ? 1 : 0.6)),
      };
    });
  } else {
    const venues = ctx.allVenues;
    const venueRng = seededRandom(hashString("anven" + env));
    const weights = venues.map((venue) => venue.mul * (0.6 + venueRng() * 0.6));
    const totalWeight = weights.reduce((total, weight) => total + weight, 0);
    const improvement = PRODUCTS.filter((entry) => inProduct(entry[0])).map(
      ([id, name, share], index) => ({
        name,
        color: palette[index],
        data: walk(
          "pi" + id,
          [1.9, 3.4, 2.6, 1.4, 0.8][PRODUCTS.findIndex((entry) => entry[0] === id)],
          0,
          0.12,
        ).map((value, day) => value - 0.3 + Math.sin(day / 6 + index) * 0.45),
        w: share,
      }),
    );
    const weightedImprovement = (pickRange: (values: number[]) => number[]) => {
      const total = improvement.reduce((sum, series) => sum + series.w, 0);
      return (
        improvement.reduce((sum, series) => sum + mean(pickRange(series.data)) * series.w, 0) /
        (total || 1)
      );
    };
    const improvementNow = weightedImprovement(current);
    const improvementBefore = weightedImprovement(previous);
    model.kpis = [
      kpi(
        "Price Improvement (bps)",
        "How much better each fill was than the best single venue at the moment the order was routed, after fees. Weighted by volume.",
        improvementNow.toFixed(2),
        change(improvementNow, improvementBefore),
      ),
      kpi("Fill Rate (%)", "Orders that filled completely.", "99.31", change(99.31, 99.12)),
      kpi(
        "Slippage, p50 (bps)",
        "Median gap between the quoted price and the fill price.",
        "0.84",
        change(0.84, 0.97, true),
      ),
      kpi(
        "Latency, p50 (ms)",
        "Median time from your API call to the venue acknowledging the order.",
        "41",
        change(41, 44, true),
      ),
    ];
    const venueColors = [
      palette[1],
      palette[0],
      palette[2],
      palette[3],
      palette[4],
      "#6a6a68",
      "#a9a9a6",
      "#2d63f5",
      "#c4c4c2",
      "#5c7fd6",
      "#7c7c7a",
    ];
    model.cards = [
      card({
        id: "pi",
        kind: "lines",
        title: "Price Improvement (bps)",
        sub: "Versus the best single venue when each order was routed, after fees.",
        help: "Days below zero are shown as they happened. We never compare against the worst venue.",
        series: improvement,
        agg: "avg",
        zeroBase: false,
        fmt: (value) => (value >= 0 ? "+" : "") + value.toFixed(2),
        fmtAxis: (value) => value.toFixed(1),
      }),
      card({
        id: "rm",
        title: "Routing Mix by Venue (%)",
        sub: "Where your users’ orders filled.",
        series: venues.map((venue, index) => ({
          name: venue.name,
          color: venueColors[index % venueColors.length],
          logo: venue.logo,
          data: walk("rm" + venue.id, (1e6 * weights[index]) / totalWeight, 0.001, 0.12),
        })),
        agg: "sum",
        modes: [
          { v: "pct", txt: "%", aria: "Share of Total" },
          { v: "abs", ic: BARS_ICON, aria: "Values" },
        ],
        fmt: usd,
      }),
    ];
    const slippage: [size: string, p50: number, p95: number][] = [
      ["Under 1K", 0.4, 1.6],
      ["1K to 10K", 0.7, 2.4],
      ["10K to 100K", 1.6, 4.9],
      ["Over 100K", 3.8, 11.2],
    ];
    const worst = Math.max(...slippage.map((row) => row[2]));
    model.slip = slippage.map(([size, p50, p95]) => ({
      size,
      p50: p50.toFixed(1),
      p95: p95.toFixed(1),
      w50: ((p50 / worst) * 100).toFixed(1),
      w95: ((p95 / worst) * 100).toFixed(1),
    }));
    model.vens = venues
      .map((venue, index) => {
        const share = (weights[index] / totalWeight) * 100;
        return {
          raw: share,
          name: venue.name,
          logo: venue.logo,
          share: share.toFixed(1),
          fill: (98.2 + venueRng() * 1.7).toFixed(2),
          partial: (0.4 + venueRng() * 2.2).toFixed(1),
          slip: (0.5 + venueRng() * 1.9).toFixed(2),
          lat: String(Math.round(30 + venueRng() * 90)),
        };
      })
      .sort((a, b) => b.raw - a.raw);
  }
  model.hasCards = model.cards.length > 0;
  return model;
}
