import type { PointerEvent } from "react";
import { DAY_MS, MONTHS, formatCompact, hashString, seededRandom } from "@openfutures/core";
import { TREASURY_NETWORKS, type PageId } from "@/data/developers";
import {
  QUICKSTART_LANGUAGES,
  restSamples,
  streamSamples,
  type QuickstartLanguage,
} from "@/data/developersQuickstart";
import type { DevContext } from "@/terminal/developers/context";
import { formatDay, formatInt, formatSignedPercent } from "@/terminal/developers/format";
import { highlightCode } from "@/terminal/developers/highlight";

const DAYS = 30;
const CHART_WIDTH = 1000;
const CHART_BASE = 200;
const CHART_HEIGHT = 180;
const PERP_FEE = 42e-5;
const SPOT_FEE = 3e-4;

const LANGUAGE_LABELS: Record<QuickstartLanguage, string> = {
  curl: "cURL",
  node: "Node.js",
  python: "Python",
  go: "Go",
  rust: "Rust",
};

/** A bar from `bottom` up by `height`, with rounded top corners when it is the top of its stack. */
function barPath(left: number, right: number, bottom: number, height: number, rounded: boolean) {
  if (height <= 0.2) {
    return "";
  }
  const top = bottom - height;
  const radius = rounded ? Math.min(4, (right - left) / 2, height) : 0;
  const f = (value: number) => value.toFixed(1);
  if (!radius) {
    return "M" + f(left) + " " + f(bottom) + "V" + f(top) + "H" + f(right) + "V" + f(bottom) + "Z";
  }
  return (
    "M" +
    f(left) +
    " " +
    f(bottom) +
    "V" +
    f(top + radius) +
    "Q" +
    f(left) +
    " " +
    f(top) +
    " " +
    f(left + radius) +
    " " +
    f(top) +
    "H" +
    f(right - radius) +
    "Q" +
    f(right) +
    " " +
    f(top) +
    " " +
    f(right) +
    " " +
    f(top + radius) +
    "V" +
    f(bottom) +
    "Z"
  );
}

/** Overview: what needs attention, setup progress, the day's numbers, 30-day volume and a quickstart. */
export function buildOverviewPage(ctx: DevContext) {
  const { state, latest, setState, env, isLive } = ctx;
  const product = state.dvOvProd || "all";
  const perpsOnly = product === "perps";
  const spotOnly = product === "spot";
  const bothProducts = !perpsOnly && !spotOnly;

  const rng = seededRandom(hashString("dvov" + env));
  const days: [perps: number, spot: number][] = [];
  let peak = 0;
  for (let day = 0; day < DAYS; day++) {
    const perps = (9e6 + rng() * 7e6) * (0.6 + day / 45) * ctx.moneyScale;
    const spot = (2e6 + rng() * 3e6) * (0.6 + day / 60) * ctx.moneyScale;
    days.push([perps, spot]);
    peak = Math.max(peak, perps + spot);
  }
  if (perpsOnly) {
    peak = days.reduce((max, day) => Math.max(max, day[0]), 0);
  }
  if (spotOnly) {
    peak = days.reduce((max, day) => Math.max(max, day[1]), 0);
  }

  let perpBars = "";
  let spotBars = "";
  const slot = CHART_WIDTH / DAYS;
  days.forEach(([perps, spot], index) => {
    const left = index * slot + 4;
    const right = (index + 1) * slot - 4;
    const perpHeight = spotOnly ? 0 : (perps / peak) * CHART_HEIGHT;
    const spotHeight = perpsOnly ? 0 : (spot / peak) * CHART_HEIGHT;
    perpBars += barPath(left, right, CHART_BASE, perpHeight, spotHeight <= 0.2);
    spotBars += barPath(left, right, CHART_BASE - perpHeight - 3, spotHeight, true);
  });

  const pick = <Value>(perps: Value, spot: Value, both: Value) =>
    perpsOnly ? perps : spotOnly ? spot : both;
  const [perpsToday, spotToday] = days[DAYS - 1];
  const [perpsYesterday, spotYesterday] = days[DAYS - 2];
  const volumeToday = pick(perpsToday, spotToday, perpsToday + spotToday);
  const volumeYesterday = pick(perpsYesterday, spotYesterday, perpsYesterday + spotYesterday);
  const treasury = TREASURY_NETWORKS.reduce((sum, network) => sum + network[1], 0) * ctx.moneyScale;
  const treasurySpot = treasury * 0.58;
  const treasuryMargin = treasury - treasurySpot;
  const activeUsers = isLive ? 2841 : 38;
  const activePerps = Math.round(activeUsers * 0.63);
  const activeSpot = activeUsers - activePerps;
  const perpFees = perpsToday * PERP_FEE;
  const spotFees = spotToday * SPOT_FEE;
  const perpVolumeShare =
    perpsToday + spotToday ? (perpsToday / (perpsToday + spotToday)) * 100 : 0;
  const perpFeeShare = perpFees + spotFees ? (perpFees / (perpFees + spotFees)) * 100 : 0;
  const scopeNote = pick(", on perps", ", on spot", ", across perps and spot");
  const volumeChange = formatSignedPercent((volumeToday / volumeYesterday - 1) * 100);
  const volumeChangeCls = volumeToday >= volumeYesterday ? "up" : "down";

  const hovered = state.dvOvHov;
  const hoveredDay = hovered != null ? days[hovered] : undefined;
  const venues = pick(ctx.perpVenues, ctx.spotVenues, ctx.allVenues);
  const topShares = [38, 29, 22];

  const steps: [label: string, done: boolean, page: PageId | null][] = [
    ["Create Your App", true, null],
    ["Copy Your Test Keys", true, "keys"],
    ["Choose Venues and Markets", true, "markets"],
    ["Add a Webhook Endpoint", ctx.hooks.length > 0, "webhooks"],
    ["Review User Policies", ctx.policiesEdited, "policies"],
    ["Invite Your Team", ctx.team.length > 6, "team"],
    ["Verify Your Business", true, "settings"],
  ];
  const doneCount = steps.filter((step) => step[1]).length;
  const allDone = doneCount === steps.length;
  const showDone = !!state.dvOvDone;

  const attention: { n: string; text: string; cta: string; go: () => void; cls: string }[] = [];
  if (ctx.pendingMoves) {
    attention.push({
      n: String(ctx.pendingMoves),
      text:
        ctx.pendingMoves === 1
          ? "treasury move waiting for approval"
          : "treasury moves waiting for approval",
      cta: "Review",
      go: ctx.goPage("treasury"),
      cls: "",
    });
  }
  if (ctx.agentRequests) {
    attention.push({
      n: String(ctx.agentRequests),
      text:
        ctx.agentRequests === 1
          ? "agent request waiting for approval"
          : "agent requests waiting for approval",
      cta: "Review",
      go: ctx.goPage("agents"),
      cls: "",
    });
  }
  if (ctx.failingHooks) {
    attention.push({
      n: String(ctx.failingHooks),
      text: ctx.failingHooks === 1 ? "webhook endpoint failing" : "webhook endpoints failing",
      cta: "Fix",
      go: ctx.goPage("webhooks"),
      cls: "is-bad",
    });
  }

  const ov = {
    prod: (
      [
        ["all", "All"],
        ["perps", "Perps"],
        ["spot", "Spot"],
      ] as const
    ).map(([id, label]) => {
      const selected = id === product;
      return {
        label,
        cls: "dv-env-o" + (selected ? " is-on" : ""),
        pressed: selected ? ("true" as const) : ("false" as const),
        pick: () => setState({ dvOvProd: id }),
      };
    }),
    prodNote: pick("Perps Only", "Spot Only", "Perps and Spot"),
    kpis: [
      {
        label: "Volume, 24h (USD)",
        help: "Notional traded by your users in the last 24 hours" + scopeNote + ".",
        value: formatInt(volumeToday),
        chg: volumeChange,
        chgCls: volumeChangeCls,
        sub: "vs yesterday",
        hasSplit: bothProducts,
        pct: perpVolumeShare.toFixed(0),
        split:
          "Perps " +
          perpVolumeShare.toFixed(0) +
          "%, spot " +
          (100 - perpVolumeShare).toFixed(0) +
          "%",
      },
      {
        label: "Active Users, 24h",
        help: "Users who placed an order or moved funds in the last 24 hours" + scopeNote + ".",
        value: formatInt(pick(activePerps, activeSpot, activeUsers)),
        chg: formatSignedPercent(isLive ? 3.1 : 5.6),
        chgCls: "up",
        sub: "vs yesterday",
        hasSplit: bothProducts,
        pct: ((activePerps / activeUsers) * 100).toFixed(0),
        split: formatInt(activePerps) + " on perps, " + formatInt(activeSpot) + " on spot",
      },
      {
        label: "Fees, 24h (USD)",
        help: "Your share of trading fees in the last 24 hours, before sweeps. Perps charge 4.2 bps, spot 3 bps.",
        value: formatInt(pick(perpFees, spotFees, perpFees + spotFees)),
        chg: volumeChange,
        chgCls: volumeChangeCls,
        sub: "vs yesterday",
        hasSplit: bothProducts,
        pct: perpFeeShare.toFixed(0),
        split: "Perps " + formatInt(perpFees) + ", spot " + formatInt(spotFees),
      },
      {
        label: "Treasury (USD)",
        help: "Everything held for your app across networks, including user balances, right now.",
        value: formatInt(pick(treasuryMargin, treasurySpot, treasury)),
        chg: formatSignedPercent(0.4),
        chgCls: "up",
        sub: "vs 24h ago",
        hasSplit: bothProducts,
        pct: ((treasuryMargin / treasury) * 100).toFixed(0),
        split: "Margin " + formatInt(treasuryMargin) + ", spot " + formatInt(treasurySpot),
      },
    ],

    barsP: perpBars,
    barsS: spotBars,
    yTop: "$" + formatCompact(peak),
    yMid: "$" + formatCompact(peak / 2),
    topVen: venues
      .slice(0, 3)
      .map((venue, index) => ({
        logo: venue.logo,
        name: venue.name,
        share: topShares[index] + "%",
      })),
    topVenMore: "+" + (venues.length - 3) + " more",
    x: [0, 10, 20, 29].map((day) => {
      const date = new Date(ctx.minuteNow - (DAYS - 1 - day) * DAY_MS);
      return {
        t: MONTHS[date.getUTCMonth()] + " " + date.getUTCDate(),
        x: ((day / (DAYS - 1)) * 100).toFixed(1),
      };
    }),
    total30:
      "$" +
      formatCompact(
        days.reduce(
          (sum, [perps, spot]) => sum + (spotOnly ? 0 : perps) + (perpsOnly ? 0 : spot),
          0,
        ),
      ),
    lgP: "dv-lgi" + (spotOnly ? " is-off" : ""),
    lgS: "dv-lgi" + (perpsOnly ? " is-off" : ""),
    hasTip: hovered != null && hovered >= 0 && hovered < DAYS,
    tipLeft: hovered != null ? (((hovered + 0.5) / DAYS) * 100).toFixed(2) : "0",
    tipSide: hovered != null && hovered > 18 ? "tip-l" : "tip-r",
    tipDate:
      hovered != null && hovered < DAYS
        ? formatDay(ctx.minuteNow - (DAYS - 1 - hovered) * DAY_MS)
        : "",
    tipP: hoveredDay ? "$" + formatCompact(hoveredDay[0]) : "",
    tipS: hoveredDay ? "$" + formatCompact(hoveredDay[1]) : "",
    move: (event: PointerEvent<HTMLElement>) => {
      const box = event.currentTarget.getBoundingClientRect();
      const day = Math.max(
        0,
        Math.min(DAYS - 1, Math.floor(((event.clientX - box.left) / box.width) * DAYS)),
      );
      if (latest().dvOvHov !== day) {
        setState({ dvOvHov: day });
      }
    },
    leave: () => setState({ dvOvHov: null }),

    health: <{ k: string; v: string; cls?: string }[]>[
      { k: "Requests, 24h", v: formatInt(isLive ? 1284330 : 18420) },
      { k: "Error Rate (%)", v: isLive ? "0.21" : "1.84" },
      { k: "Latency, p50 (ms)", v: isLive ? "38" : "41" },
      {
        k: "Failed Webhooks, 24h",
        v: String(ctx.failingHooks ? (isLive ? 14 : 3) : 0),
        cls: ctx.failingHooks ? "down" : "",
      },
    ],
    goLogs: ctx.goPage("logs"),

    attn: attention,
    hasAttn: attention.length > 0,
    noAttn: attention.length === 0,

    stepsDone: doneCount + " of " + steps.length,
    stepsPct: ((doneCount / steps.length) * 100).toFixed(0),
    todo: steps
      .map(([label, done, page], index) => ({
        n: String(index + 1),
        label,
        done,
        go: page ? ctx.goPage(page) : () => {},
      }))
      .filter((step) => !step.done),
    doneSteps: steps.filter((step) => step[1]).map(([label]) => ({ label })),
    showDone,
    doneLabel: showDone ? "Hide Completed" : "Show " + doneCount + " completed",
    toggleDone: () => setState({ dvOvDone: !latest().dvOvDone }),
    showSetup: !allDone,
    r1Cls: "dv-ov-r1" + (allDone ? " is-one" : ""),
    showQs: !isLive,
    qs: buildQuickstart(ctx, spotOnly),
  };
  return { ov };
}

/** The first API call, as a REST request or a WebSocket subscription, in five languages. */
function buildQuickstart(ctx: DevContext, spotOnly: boolean) {
  const { state, setState, env } = ctx;
  const maskedKey = "sk_" + env + "_••••" + ctx.secretLast4;
  const market = spotOnly ? "SOL/USDC" : "BTC-PERP";
  const price = spotOnly ? "184.27" : "86412.5";
  const venue = spotOnly ? "jupiter" : "hyperliquid";
  const streaming = state.dvQs === "ws";
  const samples = streaming ? streamSamples(maskedKey) : restSamples(market, maskedKey);
  const language: QuickstartLanguage =
    state.dvLang && QUICKSTART_LANGUAGES.includes(state.dvLang) ? state.dvLang : "curl";
  const livemode = ctx.isLive ? "true" : "false";

  const response = streaming
    ? `{
  "type": "order.filled",
  "data": {
    "id": "ord_3Kx9Qm2vTp",
    "market": ${JSON.stringify(market)},
    "side": "buy",
    "size": 250,
    "avg_price": ${price},
    "venue": ${JSON.stringify(venue)},
    "user": "usr_8f2k1x"
  },
  "livemode": ${livemode}
}`
    : `{
  "id": "ord_3Kx9Qm2vTp",
  "object": "order",
  "market": ${JSON.stringify(market)},
  "side": "buy",
  "size": 250,
  "status": "filled",
  "venue": ${JSON.stringify(venue)},
  "avg_price": ${price},
  "price_improvement_bps": 1.8,
  "user": "usr_8f2k1x",
  "livemode": ${livemode}
}`;

  const tool = streaming ? "wscat command" : "cURL request";
  return {
    m: streaming ? "WSS" : "POST",
    path: streaming ? "/v1/stream" : "/v1/orders",
    seg: (
      [
        ["rest", "REST"],
        ["ws", "WebSocket"],
      ] as const
    ).map(([id, label]) => {
      const selected = (streaming ? "ws" : "rest") === id;
      return {
        label,
        cls: "dv-env-o" + (selected ? " is-on" : ""),
        pressed: selected ? ("true" as const) : ("false" as const),
        pick: () => setState({ dvQs: id }),
      };
    }),
    tabs: QUICKSTART_LANGUAGES.map((id) => {
      const selected = language === id;
      return {
        label: streaming && id === "curl" ? "wscat" : LANGUAGE_LABELS[id],
        cls: "dv-cg-tab" + (selected ? " is-on" : ""),
        pressed: selected ? ("true" as const) : ("false" as const),
        pick: () => setState({ dvLang: id }),
      };
    }),
    lines: highlightCode(samples[language].replace(/\t/g, "    "), language),
    copy: ctx.copy(
      language === "curl" ? samples.curl.replace(maskedKey, ctx.secretKey) : samples[language],
      language === "curl" ? tool + " copied with your " + env + " secret key" : "Copied",
    ),
    respTitle: streaming ? "Event" : "201 Response",
    resp: highlightCode(response, "json"),
    copyResp: ctx.copy(response, streaming ? "Event Copied" : "Response Copied"),
  };
}
