import { LOGOS } from "@/assets/logos";
import {
  KIT_SCREENS,
  KITS,
  UP_DOWN_COLOURS,
  contrastOn,
  normaliseHex,
  type KitLayout,
  type KitPreviewSignature,
  type KitProduct,
  type KitScreen,
  type KitView,
} from "@/terminal/developers/kits/catalog";

/**
 * Static HTML for the kit previews. They are pictures of a finished trading app, not live
 * components, so they are built as markup strings and mounted into the page once per signature.
 */

interface PreviewOptions {
  v: KitView;
  x: "pro" | "lite";
  p: KitProduct;
  o: KitLayout;
}

const NAV_LABELS: Record<KitScreen, string> = {
  trade: "Trade",
  predict: "Predict",
  markets: "Markets",
  portfolio: "Portfolio",
  swap: "Swap",
  copy: "Copy",
};

type SampleMarket = [
  sym: string,
  name: string,
  price: number,
  change: number,
  decimals: number,
  kind: string,
];

const MARKETS: SampleMarket[] = [
  ["BTC", "Bitcoin", 67412.5, 1.84, 1, "Crypto"],
  ["ETH", "Ethereum", 3521.4, -0.62, 1, "Crypto"],
  ["SOL", "Solana", 168.22, 3.41, 2, "Crypto"],
  ["HYPE", "Hyperliquid", 38.74, 5.12, 2, "Crypto"],
  ["NVDA", "Nvidia", 131.6, 0.94, 2, "Stock"],
  ["TSLA", "Tesla", 248.9, -1.37, 2, "Stock"],
  ["AAPL", "Apple", 226.4, 0.31, 2, "Stock"],
  ["XAU", "Gold", 2648.1, 0.12, 1, "Commodity"],
  ["SUI", "Sui", 3.82, -2.2, 3, "Crypto"],
  ["XRP", "XRP", 2.31, 0.8, 3, "Crypto"],
  ["DOGE", "Dogecoin", 0.1642, 2.9, 4, "Crypto"],
  ["US500", "S&P 500", 5912.4, 0.42, 1, "Index"],
];

type SampleTrader = [
  name: string,
  returnPct: number,
  copiers: number,
  drawdown: number,
  winRate: number,
  product: string,
];

const TRADERS: SampleTrader[] = [
  ["northwind", 42.8, 318, 6.2, 64, "Perps"],
  ["delta.nine", 31.4, 204, 9.8, 58, "Perps"],
  ["ayo.fx", 27.9, 451, 4.1, 71, "Spot"],
  ["lumen", 19.6, 127, 3.4, 67, "Predictions"],
  ["saito", 16.2, 96, 7.7, 55, "Perps"],
  ["quietcarry", 12.8, 388, 2.2, 74, "Spot"],
];

type SampleEvent = [
  question: string,
  category: string,
  chance: number,
  volume: string,
  ends: string,
  move: number,
];

const EVENTS: SampleEvent[] = [
  ["Fed cuts rates at the March meeting?", "Macro", 62, "4.2M", "Mar 19", 4],
  ["BTC above $100,000 by June 30?", "Crypto", 38, "9.8M", "Jun 30", -2],
  ["NVDA closes above $150 this quarter?", "Stocks", 44, "1.6M", "Mar 31", 6],
  ["US CPI below 3.0% in February?", "Macro", 71, "2.9M", "Mar 12", 1],
  ["Gold trades above $3,000 before July?", "Commodities", 27, "860K", "Jun 30", -3],
  ["ETH flips SOL in weekly DEX volume?", "Crypto", 55, "1.1M", "Sun", 9],
];

const ICONS = {
  trade: "M4 19V9M9 19V5M14 19v-7M19 19V8",
  predict: "M12 3a9 9 0 1 0 9 9h-9z M15 3.5A9 9 0 0 1 20.5 9H15z",
  markets: "M3 17l6-6 4 4 8-8M15 7h6v6",
  portfolio: "M4 7h16v12H4zM4 11h16M15 15h2",
  swap: "M7 4v16M7 20l-3-3M7 20l3-3M17 20V4M17 4l-3 3M17 4l3 3",
  copy: "M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 19a6 6 0 0 1 12 0M18 8v6M15 11h6",
  search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-3.5-3.5",
  star: "M12 4l2.5 5 5.5.8-4 3.9.9 5.5L12 16.6 7.1 19.2l.9-5.5-4-3.9 5.5-.8z",
  back: "M15 6l-6 6 6 6",
  down: "M12 5v14M6 13l6 6 6-6",
  plus: "M12 5v14M5 12h14",
  chev: "M6 9l6 6 6-6",
  bell: "M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20h4",
  x: "M6 6l12 12M18 6 6 18",
};

/** Gradient ids must be unique across every chart on the page. */
let chartCount = 0;

function icon(path: string, size?: number) {
  return (
    '<svg width="' +
    (size || 18) +
    '" height="' +
    (size || 18) +
    '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' +
    path +
    '"></path></svg>'
  );
}

/** Park-Miller generator, so every preview draws the same data on every load. */
function seededRandom(seed: number) {
  let value = seed || 1;
  return () => {
    value = (value * 16807) % 2147483647;
    return (value - 1) / 2147483646;
  };
}

function fixed(value: number, decimals?: number) {
  return Number(value).toLocaleString("en-US", {
    minimumFractionDigits: decimals ?? 2,
    maximumFractionDigits: decimals ?? 2,
  });
}

function logo(sym: string, extraClass?: string) {
  const src = LOGOS[String(sym).toLowerCase()];
  return src
    ? '<img class="kt-lg' + (extraClass ? " " + extraClass : "") + '" src="' + src + '" alt="">'
    : '<i class="kt-lg kt-lgx' + (extraClass ? " " + extraClass : "") + '"></i>';
}

function change(pct: number) {
  return (
    '<span class="' +
    (pct >= 0 ? "kt-up" : "kt-dn") +
    '">' +
    (pct >= 0 ? "+" : "") +
    pct.toFixed(2) +
    "%</span>"
  );
}

type Candle = [open: number, high: number, low: number, close: number, volume: number];

function candles(seed: number, count: number, last: number): Candle[] {
  const random = seededRandom(seed);
  let price = 100;
  const rows: Candle[] = [];
  for (let i = 0; i < count; i++) {
    const swing = 0.0026 + 0.0034 * Math.abs(Math.sin(i / 7 + seed));
    const drift = Math.sin((i / count) * 5.2 + seed * 0.7) * 0.0016 + 7e-4;
    const open = price;
    const close = open * (1 + drift + (random() - 0.5) * 2 * swing);
    const high = Math.max(open, close) * (1 + random() * swing * 0.8);
    const low = Math.min(open, close) * (1 - random() * swing * 0.8);
    rows.push([open, high, low, close, 0.25 + random() * (0.5 + (Math.abs(close - open) / open) * 90)]);
    price = close;
  }
  const scale = last / price;
  return rows.map((row) => [row[0] * scale, row[1] * scale, row[2] * scale, row[3] * scale, row[4]]);
}

interface ChartOptions {
  h?: number;
  pct?: boolean;
  vol?: boolean;
  bare?: boolean;
  times?: string[];
}

function chart(seed: number, count: number, last: number, decimals: number, options: ChartOptions = {}) {
  const width = 800;
  const height = options.h || 320;
  let rows = candles(seed, count, last);
  let low = Infinity;
  let high = -Infinity;
  let maxVolume = 0;
  const gradientId = "kg" + ++chartCount;
  if (options.pct) {
    rows = rows.map(
      (row) =>
        row.map((value, i) =>
          i < 4 ? Math.max(3, Math.min(97, last + (value - last) * 5)) : value,
        ) as Candle,
    );
  }
  rows.forEach((row) => {
    low = Math.min(low, row[2]);
    high = Math.max(high, row[1]);
    maxVolume = Math.max(maxVolume, row[4]);
  });
  const pad = (high - low) * 0.08;
  low -= pad;
  high += pad;
  if (options.pct) {
    low = Math.max(0, low - 6);
    high = Math.min(100, high + 6);
  }
  const volumeHeight = options.vol === false || options.bare ? 0 : height * 0.15;
  const plotHeight = height - volumeHeight - 4;
  const y = (value: number) => 4 + ((high - value) / (high - low)) * (plotHeight - 8);
  const step = width / count;
  let grid = "";
  let bodies = "";
  let volumes = "";
  let line = "";
  let axis = "";
  for (let i = 0; i < 5; i++) {
    const value = high - ((high - low) * (i + 0.5)) / 5;
    const top = y(value);
    grid += '<path d="M0 ' + top.toFixed(1) + "H" + width + '"></path>';
    axis +=
      '<span style="top:' +
      ((top / height) * 100).toFixed(2) +
      '%">' +
      (options.pct ? value.toFixed(0) + "%" : fixed(value, decimals)) +
      "</span>";
  }
  rows.forEach((row, i) => {
    const up = row[3] >= row[0];
    const left = i * step;
    const bodyTop = Math.min(y(row[0]), y(row[3]));
    const bodyHeight = Math.max(1.2, Math.abs(y(row[0]) - y(row[3])));
    const side = up ? "u" : "d";
    bodies +=
      '<g class="' +
      side +
      '"><path d="M' +
      (left + step / 2).toFixed(1) +
      " " +
      y(row[1]).toFixed(1) +
      "V" +
      y(row[2]).toFixed(1) +
      '"></path><rect x="' +
      (left + step * 0.2).toFixed(1) +
      '" y="' +
      bodyTop.toFixed(1) +
      '" width="' +
      (step * 0.6).toFixed(1) +
      '" height="' +
      bodyHeight.toFixed(1) +
      '" rx="0.8"></rect></g>';
    if (volumeHeight) {
      const barHeight = (row[4] / maxVolume) * volumeHeight;
      volumes +=
        '<rect class="' +
        side +
        '" x="' +
        (left + step * 0.2).toFixed(1) +
        '" y="' +
        (height - barHeight).toFixed(1) +
        '" width="' +
        (step * 0.6).toFixed(1) +
        '" height="' +
        barHeight.toFixed(1) +
        '"></rect>';
    }
    line += (i ? "L" : "M") + (left + step / 2).toFixed(1) + " " + y(row[3]).toFixed(1);
  });
  const lastClose = rows[count - 1][3];
  const lastTop = ((y(lastClose) / height) * 100).toFixed(2);
  const lastX = ((count - 0.5) * step).toFixed(1);
  const svg =
    '<svg class="kt-svg" viewBox="0 0 ' +
    width +
    " " +
    height +
    '" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="' +
    gradientId +
    '" x1="0" y1="0" x2="0" y2="1"><stop class="s0" offset="0"></stop><stop class="s1" offset="1"></stop></linearGradient></defs><g class="kt-gr">' +
    grid +
    '</g><g class="kt-vl">' +
    volumes +
    '</g><g class="kt-cd">' +
    bodies +
    '</g><g class="kt-ln"><path class="a" fill="url(#' +
    gradientId +
    ')" d="' +
    line +
    "L" +
    lastX +
    " " +
    (height - volumeHeight) +
    "L" +
    (step / 2).toFixed(1) +
    " " +
    (height - volumeHeight) +
    'Z"></path><path class="l" d="' +
    line +
    '"></path></g></svg>';
  if (options.bare) {
    return '<div class="kt-cw bare"><div class="kt-ci">' + svg + "</div></div>";
  }
  const times = (options.times || ["09:00", "12:00", "15:00", "18:00", "21:00", "00:00"])
    .map((time) => "<span>" + time + "</span>")
    .join("");
  return (
    '<div class="kt-cw' +
    (options.pct ? " ln" : "") +
    '"><div class="kt-ci">' +
    svg +
    '<i class="kt-lp" style="top:' +
    lastTop +
    '%"></i></div><div class="kt-ax">' +
    axis +
    '<b class="kt-lt" style="top:' +
    lastTop +
    '%">' +
    (options.pct ? lastClose.toFixed(0) + "%" : fixed(lastClose, decimals)) +
    '</b></div><div class="kt-tx">' +
    times +
    "</div></div>"
  );
}

function sparkline(seed: number, up: boolean) {
  const rows = candles(seed, 20, 100);
  let low = 1e9;
  let high = -1e9;
  let path = "";
  if (!up) {
    rows.reverse();
  }
  rows.forEach((row) => {
    low = Math.min(low, row[3]);
    high = Math.max(high, row[3]);
  });
  rows.forEach((row, i) => {
    path +=
      (i ? "L" : "M") +
      ((i * 80) / 19).toFixed(1) +
      " " +
      (22 - ((row[3] - low) / (high - low || 1)) * 20).toFixed(1);
  });
  return (
    '<svg class="kt-sp ' +
    (up ? "u" : "d") +
    '" viewBox="0 0 80 24" preserveAspectRatio="none" aria-hidden="true"><path d="' +
    path +
    '"></path></svg>'
  );
}

function bookSides(levels: number, mid: number, decimals: number) {
  const random = seededRandom(77);
  let asks = "";
  let bids = "";
  let askTotal = 0;
  let bidTotal = 0;
  const rows: [number, number, number, number, number, number][] = [];
  for (let i = 0; i < levels; i++) {
    const askSize = 0.05 + random() * 1.4;
    const bidSize = 0.05 + random() * 1.4;
    askTotal += askSize;
    bidTotal += bidSize;
    rows.push([
      mid * (1 + (i + 1) * 12e-5),
      askSize,
      askTotal,
      mid * (1 - (i + 1) * 12e-5),
      bidSize,
      bidTotal,
    ]);
  }
  const deepest = Math.max(askTotal, bidTotal);
  for (let i = levels - 1; i >= 0; i--) {
    asks +=
      '<div class="kt-or a" style="--d:' +
      ((rows[i][2] / deepest) * 100).toFixed(0) +
      '%"><span class="kt-dn">' +
      fixed(rows[i][0], decimals) +
      "</span><span>" +
      rows[i][1].toFixed(3) +
      '</span><span class="kt-dim">' +
      rows[i][2].toFixed(2) +
      "</span></div>";
  }
  for (let i = 0; i < levels; i++) {
    bids +=
      '<div class="kt-or b" style="--d:' +
      ((rows[i][5] / deepest) * 100).toFixed(0) +
      '%"><span class="kt-up">' +
      fixed(rows[i][3], decimals) +
      "</span><span>" +
      rows[i][4].toFixed(3) +
      '</span><span class="kt-dim">' +
      rows[i][5].toFixed(2) +
      "</span></div>";
  }
  return { asks, bids };
}

function orderBook(levels: number) {
  const book = bookSides(levels, 67412.5, 1);
  return (
    '<div class="kt-p kt-ob"><div class="kt-h"><span class="kt-tabs in"><span class="on">Order Book</span><span>Trades</span></span><span class="kt-mini">0.1' +
    icon(ICONS.chev, 12) +
    '</span></div><div class="kt-oh"><span>Price (USD)</span><span>Size (BTC)</span><span>Total</span></div><div class="kt-obl a">' +
    book.asks +
    '</div><div class="kt-mid"><b class="kt-up">67,412.5</b><span class="kt-dim">Spread 0.02%</span></div><div class="kt-obl">' +
    book.bids +
    "</div></div>"
  );
}

function sizeSlider(pct: number) {
  return (
    '<div class="kt-sl"><i><em style="width:' +
    pct +
    '%"></em><u style="left:' +
    pct +
    '%"></u></i><span><s>0%</s><s>25%</s><s>50%</s><s>75%</s><s>100%</s></span></div>'
  );
}

function orderTicket(product: KitProduct) {
  const perps = product !== "spot";
  return (
    '<div class="kt-p kt-tk">' +
    (perps
      ? '<div class="kt-mg"><span class="kt-mini">Cross' +
        icon(ICONS.chev, 12) +
        '</span><span class="kt-mini">10x' +
        icon(ICONS.chev, 12) +
        "</span></div>"
      : "") +
    '<div class="kt-sg"><span class="on">' +
    (perps ? "Long" : "Buy") +
    "</span><span>" +
    (perps ? "Short" : "Sell") +
    '</span></div><div class="kt-tabs"><span class="on">Limit</span><span>Market</span><span>Stop</span></div><div class="kt-sum"><span>Available</span><b>12,480.00 USDC</b></div><div class="kt-f"><small>Price</small><b>67,412.5 <em>USD</em></b></div><div class="kt-f"><small>Size</small><b>0.250 <em>BTC</em></b></div>' +
    sizeSlider(40) +
    (perps
      ? '<div class="kt-ck"><span><i></i>Reduce only</span><span><i></i>TP / SL</span></div>'
      : "") +
    '<div class="kt-sums"><div class="kt-sum"><span>Order value</span><b>16,853.13 USD</b></div>' +
    (perps
      ? '<div class="kt-sum"><span>Margin</span><b>1,685.31 USD</b></div><div class="kt-sum"><span>Est. liquidation</span><b>61,020.4</b></div>'
      : "") +
    '<div class="kt-sum"><span>Fee</span><b>5.90 USD</b></div></div><div class="kt-btn kt-buy">' +
    (perps ? "Long BTC" : "Buy BTC") +
    '</div><div class="kt-acct"><b>Account</b><div class="kt-sum"><span>Equity</span><b>37,872.00 USD</b></div><div class="kt-sum"><span>' +
    (perps ? "Unrealized PnL" : "In Orders") +
    "</span><b" +
    (perps ? ' class="kt-up">+389.73' : ">500.00") +
    " USD</b></div>" +
    (perps
      ? '<div class="kt-sum"><span>Margin ratio</span><b>18.0%</b></div><i><em></em></i>'
      : "") +
    "</div></div>"
  );
}

function liteTicket(product: KitProduct) {
  const perps = product !== "spot";
  return (
    '<div class="kt-p kt-lt2"><div class="kt-sg"><span class="on">' +
    (perps ? "Up" : "Buy") +
    "</span><span>" +
    (perps ? "Down" : "Sell") +
    '</span></div><div class="kt-amt"><small>Amount</small><b><em>$</em>500</b><small>You get about 0.00742 BTC</small></div><div class="kt-q4"><span>$50</span><span class="on">$500</span><span>$1,000</span><span>Max</span></div>' +
    (perps
      ? '<div class="kt-q4 lev"><span>1x</span><span>2x</span><span class="on">5x</span><span>10x</span></div>'
      : "") +
    '<div class="kt-sums"><div class="kt-sum"><span>Pay with</span><b class="kt-as">' +
    logo("usdc", "xs") +
    "12,480.00 USDC</b></div>" +
    (perps
      ? '<div class="kt-sum"><span>Closes automatically at</span><b>54,150.0</b></div>'
      : "") +
    '<div class="kt-sum"><span>Fee</span><b>0.18 USD</b></div></div><div class="kt-btn kt-buy">' +
    (perps ? "Go Up on BTC" : "Buy BTC") +
    "</div></div>"
  );
}

function chartHeader(product: KitProduct, compact?: boolean) {
  const perps = product !== "spot";
  const stats = perps
    ? [
        ["Mark", "67,414.2"],
        ["Funding / Countdown", '<i class="kt-up">0.0100%</i> 03:12:44'],
        ["24h Volume", "1.84B"],
        ["Open Interest", "912.4M"],
      ]
    : [
        ["24h High", "68,104.0"],
        ["24h Low", "65,870.5"],
        ["24h Volume", "412.6M"],
        ["Market Cap", "1.33T"],
      ];
  return (
    '<div class="kt-chh"><span class="kt-pair">' +
    logo("btc") +
    "<b>" +
    (perps ? "BTC-PERP" : "BTC / USDC") +
    "</b>" +
    (compact ? "" : icon(ICONS.chev, 14)) +
    '</span><span class="kt-px"><b>67,412.5</b>' +
    change(1.84) +
    "</span>" +
    (compact
      ? ""
      : stats
          .map(
            (stat) =>
              '<span class="kt-st"><small>' + stat[0] + "</small><b>" + stat[1] + "</b></span>",
          )
          .join("")) +
    "</div>"
  );
}

function priceChart(product: KitProduct, count?: number) {
  return (
    '<div class="kt-p kt-ch">' +
    chartHeader(product) +
    '<div class="kt-tf"><span>5m</span><span>15m</span><span class="on">1h</span><span>4h</span><span>1D</span><span>1W</span><em></em><span class="ic">' +
    icon("M4 19V9M9 19V5M14 19v-7M19 19V8", 14) +
    '</span><span class="ic">Indicators</span></div><div class="kt-cv">' +
    chart(23, count || 60, 67412.5, 1) +
    "</div></div>"
  );
}

function positions(product: KitProduct) {
  if (product === "spot") {
    const balances: [string, string, string, number, number][] = [
      ["BTC", "0.2500", "0.2500", 16853.13, 4.2],
      ["SOL", "31.00", "31.00", 5214.82, 11.6],
      ["USDC", "12,480.00", "11,980.00", 12480, 0],
    ];
    return (
      '<div class="kt-p kt-pos"><div class="kt-h"><span class="kt-tabs in"><span class="on">Balances</span><span>Open Orders <em>2</em></span><span>History</span></span></div><div class="kt-tr kt-th kt-c5"><span>Asset</span><span>Total</span><span>Available</span><span>Value (USD)</span><span>PnL</span></div>' +
      balances
        .map(
          (row) =>
            '<div class="kt-tr kt-c5"><span class="kt-as">' +
            logo(row[0]) +
            "<b>" +
            row[0] +
            "</b></span><span>" +
            row[1] +
            "</span><span>" +
            row[2] +
            "</span><span>" +
            fixed(row[3]) +
            "</span>" +
            (row[4] ? change(row[4]) : '<span class="kt-dim">0.00%</span>') +
            "</div>",
        )
        .join("") +
      "</div>"
    );
  }
  const open: [string, string, string, string, string, string, string, number][] = [
    ["BTC", "Long", "10x", "0.250", "66,180.0", "67,412.5", "61,020.4", 308.13],
    ["NVDA", "Long", "5x", "40", "128.40", "131.60", "104.10", 128],
    ["ETH", "Short", "8x", "2.00", "3,498.2", "3,521.4", "3,902.6", -46.4],
  ];
  return (
    '<div class="kt-p kt-pos"><div class="kt-h"><span class="kt-tabs in"><span class="on">Positions <em>3</em></span><span>Open Orders <em>2</em></span><span>History</span></span></div><div class="kt-tr kt-th kt-c7"><span>Market</span><span>Size</span><span>Entry</span><span>Mark</span><span>Liq.</span><span>PnL (USD)</span><span></span></div>' +
    open
      .map(
        (row) =>
          '<div class="kt-tr kt-c7"><span class="kt-as">' +
          logo(row[0]) +
          "<b>" +
          row[0] +
          '</b><em class="kt-tag ' +
          (row[1] === "Long" ? "u" : "d") +
          '">' +
          row[1] +
          " " +
          row[2] +
          "</em></span><span>" +
          row[3] +
          "</span><span>" +
          row[4] +
          "</span><span>" +
          row[5] +
          '</span><span class="kt-dim">' +
          row[6] +
          '</span><span class="' +
          (row[7] >= 0 ? "kt-up" : "kt-dn") +
          '">' +
          (row[7] >= 0 ? "+" : "") +
          fixed(row[7]) +
          '</span><span><span class="kt-mini">Close</span></span></div>',
      )
      .join("") +
    "</div>"
  );
}

function marketList(count: number) {
  return (
    '<div class="kt-p kt-mk"><div class="kt-h"><span>Markets</span>' +
    icon(ICONS.search, 15) +
    '</div><div class="kt-chips"><span class="kt-chip on">All</span><span class="kt-chip">Perps</span><span class="kt-chip">Spot</span></div>' +
    MARKETS.slice(0, count)
      .map(
        (market, i) =>
          '<div class="kt-mr' +
          (i ? "" : " on") +
          '"><span class="kt-as">' +
          logo(market[0]) +
          "<b>" +
          market[0] +
          "</b></span><span>" +
          fixed(market[2], market[4]) +
          "</span>" +
          change(market[3]) +
          "</div>",
      )
      .join("") +
    "</div>"
  );
}

function swapCard() {
  return (
    '<div class="kt-sw"><div class="kt-swb"><small>You pay</small><div><b>0.05</b><span class="kt-tok">' +
    logo("btc") +
    "BTC" +
    icon(ICONS.chev, 12) +
    '</span></div><small>$3,370.63</small></div><span class="kt-flip">' +
    icon(ICONS.down, 15) +
    '</span><div class="kt-swb"><small>You receive</small><div><b>86.92</b><span class="kt-tok">' +
    logo("hype") +
    "HYPE" +
    icon(ICONS.chev, 12) +
    '</span></div><small>$3,367.28</small></div><div class="kt-sums"><div class="kt-sum"><span>Rate</span><b>1 BTC = 1,738.4 HYPE</b></div><div class="kt-sum"><span>Route</span><b>Best price, 2 hops</b></div><div class="kt-sum"><span>Fee</span><b>3.35 USD</b></div></div><div class="kt-btn">Swap</div></div>'
  );
}

function traderCard(trader: SampleTrader, index: number) {
  return (
    '<div class="kt-p kt-ld"><div class="kt-ldh"><i class="kt-av">' +
    trader[0].charAt(0).toUpperCase() +
    "</i><span><b>" +
    trader[0] +
    "</b><small>" +
    trader[2] +
    ' copiers</small></span><em class="kt-tag">' +
    trader[5] +
    '</em></div><div class="kt-ldr"><span><small>30d Return</small><b class="kt-up">+' +
    trader[1].toFixed(1) +
    "%</b></span>" +
    sparkline(31 + index * 7, true) +
    '</div><div class="kt-ldm"><span><small>Max Drawdown</small><b>' +
    trader[3].toFixed(1) +
    "%</b></span><span><small>Win Rate</small><b>" +
    trader[4] +
    '%</b></span></div><div class="kt-btn ghost">Copy</div></div>'
  );
}

function eventCard(event: SampleEvent, index: number, big?: boolean) {
  return (
    '<div class="kt-p kt-ev' +
    (big ? " big" : "") +
    (index === 0 && !big ? " on" : "") +
    '"><div class="kt-evh"><em class="kt-tag">' +
    event[1] +
    "</em><small>Ends " +
    event[4] +
    '</small></div><b class="kt-evq">' +
    event[0] +
    '</b><div class="kt-evp"><b>' +
    event[2] +
    '%</b><small>chance</small><span class="' +
    (event[5] >= 0 ? "kt-up" : "kt-dn") +
    '">' +
    (event[5] >= 0 ? "+" : "") +
    event[5] +
    ' pts</span></div><i class="kt-bar"><em style="width:' +
    event[2] +
    '%"></em></i><div class="kt-yn"><span class="y">Yes ' +
    event[2] +
    '¢</span><span class="n">No ' +
    (100 - event[2]) +
    '¢</span></div><small class="kt-evv">' +
    event[3] +
    " USD volume</small></div>"
  );
}

function eventTicket() {
  return '<div class="kt-p kt-tk kt-evt"><div class="kt-sg yn"><span class="on">Yes 62¢</span><span>No 38¢</span></div><div class="kt-tabs"><span class="on">Market</span><span>Limit</span></div><div class="kt-sum"><span>Available</span><b>12,480.00 USDC</b></div><div class="kt-f"><small>Amount</small><b>250.00 <em>USD</em></b></div><div class="kt-q4"><span>$50</span><span class="on">$250</span><span>$1,000</span><span>Max</span></div><div class="kt-sums"><div class="kt-sum"><span>Shares</span><b>403.2</b></div><div class="kt-sum"><span>Average price</span><b>62¢</b></div><div class="kt-sum"><span>Pays out if Yes</span><b class="kt-up">403.20 USD</b></div></div><div class="kt-btn kt-buy">Buy Yes</div><div class="kt-rules"><b>Rules</b>Resolves Yes if the target range is lowered at the March meeting. Each Yes share then pays 1 USD. Otherwise it pays nothing.</div></div>';
}

function desktopChrome(view: KitView) {
  return (
    '<aside class="kt-rail"><i class="kt-mark"></i>' +
    KIT_SCREENS.map(
      (screen) =>
        '<span class="' + (screen[0] === view ? "on" : "") + '">' + icon(ICONS[screen[0]], 19) + "</span>",
    ).join("") +
    '</aside><header class="kt-top"><span class="kt-br"><i class="kt-mark"></i>Your App</span><nav class="kt-nav">' +
    KIT_SCREENS.map(
      (screen) =>
        '<span class="' + (screen[0] === view ? "on" : "") + '">' + NAV_LABELS[screen[0]] + "</span>",
    ).join("") +
    '</nav><span class="kt-tick">' +
    MARKETS.slice(1, 5)
      .map(
        (market) =>
          "<span><b>" + market[0] + "</b>" + fixed(market[2], market[4]) + " " + change(market[3]) + "</span>",
      )
      .join("") +
    '</span><span class="kt-tr2"><span class="kt-srch">' +
    icon(ICONS.search, 14) +
    'Search</span><span class="kt-btn sm">Deposit</span><span class="kt-bell">' +
    icon(ICONS.bell, 16) +
    '</span><i class="kt-av">K</i></span></header>'
  );
}

function desktopBody(options: PreviewOptions) {
  const view = options.v;
  const lite = options.x === "lite";
  const product = options.p;
  let body = "";
  let viewClass = "kt-v-" + view;
  if (view === "markets") {
    body =
      '<div class="kt-p kt-full"><div class="kt-h lg"><span>Markets</span><span class="kt-chips in"><span class="kt-chip on">All</span><span class="kt-chip">Perps</span><span class="kt-chip">Spot</span><span class="kt-chip">Stocks</span><span class="kt-chip">Predictions</span></span></div><div class="kt-tr kt-th kt-m6"><span>Asset</span><span>Price (USD)</span><span>24h Change</span><span class="kt-pro">24h Volume (USD)</span><span>Last 7 Days</span><span></span></div>' +
      MARKETS.map(
        (market, i) =>
          '<div class="kt-tr kt-m6"><span class="kt-as">' +
          logo(market[0]) +
          "<b>" +
          market[0] +
          "</b><small>" +
          market[1] +
          "</small></span><span>" +
          fixed(market[2], market[4]) +
          "</span>" +
          change(market[3]) +
          '<span class="kt-pro">' +
          (1840 / (i + 1)).toFixed(1) +
          "M</span>" +
          sparkline(5 + i * 3, market[3] >= 0) +
          '<span><span class="kt-mini">' +
          (lite ? "Buy" : "Trade") +
          "</span></span></div>",
      ).join("") +
      "</div>";
  } else if (view === "portfolio") {
    body =
      '<div class="kt-p kt-hero"><small>Total Balance (USD)</small><b class="kt-big">37,872.00</b><span class="kt-pill"><i class="kt-up">+482.93 (1.29%)</i> today</span><div class="kt-cv">' +
      chart(9, 60, 37872, 0, { h: 220, vol: false }) +
      '</div><div class="kt-tf"><span>1D</span><span class="on">1W</span><span>1M</span><span>3M</span><span>1Y</span><span>All</span></div></div><div class="kt-p kt-side"><div class="kt-h"><span>Allocation</span></div>' +
      (
        [
          ["Perps Margin", 41],
          ["Spot", 33],
          ["Predictions", 12],
          ["Cash", 14],
        ] as [string, number][]
      )
        .map(
          (slice) =>
            '<div class="kt-al"><span>' +
            slice[0] +
            "</span><b>" +
            slice[1] +
            '%</b><i><em style="width:' +
            slice[1] +
            '%"></em></i></div>',
        )
        .join("") +
      '<div class="kt-row2"><span class="kt-btn">Deposit</span><span class="kt-btn ghost">Withdraw</span></div></div><div class="kt-p kt-hold"><div class="kt-h"><span class="kt-tabs in"><span class="on">Holdings</span><span>Positions <em>3</em></span><span>Predictions <em>2</em></span></span></div><div class="kt-tr kt-th kt-m5"><span>Asset</span><span>Price (USD)</span><span>24h Change</span><span>Holdings</span><span>Value (USD)</span></div>' +
      MARKETS.slice(0, 5)
        .map((market, i) => {
          const held = [0.25, 2.4, 31, 120, 40][i];
          return (
            '<div class="kt-tr kt-m5"><span class="kt-as">' +
            logo(market[0]) +
            "<b>" +
            market[0] +
            "</b><small>" +
            market[1] +
            "</small></span><span>" +
            fixed(market[2], market[4]) +
            "</span>" +
            change(market[3]) +
            "<span>" +
            held +
            "</span><span>" +
            fixed(held * market[2]) +
            "</span></div>"
          );
        })
        .join("") +
      "</div>";
  } else if (view === "swap") {
    body =
      '<div class="kt-swc">' +
      swapCard() +
      '</div><div class="kt-p kt-side"><div class="kt-h"><span>Recent Swaps</span></div>' +
      [
        ["BTC", "HYPE", "0.05", "86.92"],
        ["USDC", "SOL", "500", "2.97"],
        ["ETH", "USDC", "0.8", "2,817.1"],
        ["USDC", "NVDA", "1,000", "7.59"],
      ]
        .map(
          (swap) =>
            '<div class="kt-mr"><span class="kt-as">' +
            logo(swap[0]) +
            logo(swap[1]) +
            "<b>" +
            swap[0] +
            " to " +
            swap[1] +
            "</b></span><span>" +
            swap[2] +
            '</span><span class="kt-dim">' +
            swap[3] +
            "</span></div>",
        )
        .join("") +
      "</div>";
  } else if (view === "copy") {
    body =
      '<div class="kt-cph"><span><b class="kt-ttl">Top Traders</b><small>Follow a trader and their orders are placed from your own account.</small></span><span class="kt-chips in"><span class="kt-chip on">Top return</span><span class="kt-chip">Low drawdown</span><span class="kt-chip">Most copied</span></span></div>' +
      TRADERS.map(traderCard).join("");
  } else if (view === "predict") {
    if (lite) {
      viewClass += " lite";
      body =
        '<div class="kt-cph"><span><b class="kt-ttl">Predictions</b><small>Pick a side. Each share pays 1 USD if you are right.</small></span><span class="kt-chips in"><span class="kt-chip on">Trending</span><span class="kt-chip">Macro</span><span class="kt-chip">Crypto</span><span class="kt-chip">Stocks</span></span></div>' +
        EVENTS.map((event, i) => eventCard(event, i, true)).join("");
    } else {
      body =
        '<div class="kt-evl"><div class="kt-chips in"><span class="kt-chip on">Trending</span><span class="kt-chip">Macro</span><span class="kt-chip">Crypto</span></div>' +
        EVENTS.slice(0, 4)
          .map((event, i) => eventCard(event, i))
          .join("") +
        '</div><div class="kt-p kt-ch"><div class="kt-chh"><span class="kt-pair"><b>' +
        EVENTS[0][0] +
        '</b></span></div><div class="kt-chh sub"><span class="kt-px"><b>62%</b><span class="kt-up">+4 pts</span></span><span class="kt-st"><small>Volume</small><b>4.2M USD</b></span><span class="kt-st"><small>Ends</small><b>Mar 19</b></span><span class="kt-st"><small>Resolves by</small><b>Official statement</b></span></div><div class="kt-tf"><span>1D</span><span class="on">1W</span><span>1M</span><span>All</span></div><div class="kt-cv">' +
        chart(41, 60, 62, 0, {
          pct: true,
          vol: false,
          times: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
        }) +
        "</div></div>" +
        eventTicket() +
        '<div class="kt-p kt-pos"><div class="kt-h"><span class="kt-tabs in"><span class="on">Your Predictions <em>2</em></span><span>Open Orders</span><span>Resolved</span></span></div><div class="kt-tr kt-th kt-c5"><span>Market</span><span>Side</span><span>Shares</span><span>Average</span><span>Value (USD)</span></div><div class="kt-tr kt-c5"><span><b>Fed cuts rates at the March meeting?</b></span><span class="kt-up">Yes</span><span>403.2</span><span>58¢</span><span>249.98</span></div><div class="kt-tr kt-c5"><span><b>BTC above $100,000 by June 30?</b></span><span class="kt-dn">No</span><span>150.0</span><span>60¢</span><span>93.00</span></div></div>';
    }
  } else if (lite) {
    viewClass += " lite";
    body =
      '<div class="kt-p kt-ch kt-lch">' +
      chartHeader(product, true) +
      '<div class="kt-cv">' +
      chart(23, 60, 67412.5, 1, { bare: true, h: 300 }) +
      '</div><div class="kt-tf"><span>1H</span><span class="on">1D</span><span>1W</span><span>1M</span><span>1Y</span><span>All</span></div><div class="kt-facts">' +
      [
        ["Your Position", product === "spot" ? "0.2500 BTC" : "0.250 BTC, 5x"],
        ["Value (USD)", "16,853.13"],
        ["Profit (USD)", '<i class="kt-up">+308.13</i>'],
        ["24h Volume (USD)", "1.84B"],
      ]
        .map((fact) => "<span><small>" + fact[0] + "</small><b>" + fact[1] + "</b></span>")
        .join("") +
      '</div></div><div class="kt-rc">' +
      liteTicket(product) +
      '<div class="kt-p kt-act"><div class="kt-h"><span>Recent Activity</span></div>' +
      [
        ["btc", "Bought BTC", "Today, 14:02", "+0.00742 BTC"],
        ["usdc", "Added Money", "Yesterday", "+1,000.00 USDC"],
        ["nvda", "Sold NVDA", "Mon", "-4.00 NVDA"],
      ]
        .map(
          (activity) =>
            '<div class="kt-mr"><span class="kt-as">' +
            logo(activity[0]) +
            "<span><b>" +
            activity[1] +
            "</b><small>" +
            activity[2] +
            "</small></span></span><span></span><span>" +
            activity[3] +
            "</span></div>",
        )
        .join("") +
      '</div></div><div class="kt-trend">' +
      MARKETS.slice(1, 5)
        .map(
          (market) =>
            '<div class="kt-p kt-tc"><span class="kt-as">' +
            logo(market[0]) +
            "<span><b>" +
            market[0] +
            "</b><small>" +
            market[1] +
            '</small></span></span><span class="kt-tcp"><b>' +
            fixed(market[2], market[4]) +
            "</b>" +
            change(market[3]) +
            "</span></div>",
        )
        .join("") +
      "</div>";
  } else {
    body = marketList(10) + priceChart(product) + orderBook(14) + orderTicket(product) + positions(product);
  }
  return desktopChrome(view) + '<main class="kt-body ' + viewClass + '">' + body + "</main>";
}

function mobileBody(options: PreviewOptions) {
  const view = options.v;
  const lite = options.x === "lite";
  const perps = options.p !== "spot";
  const layout = options.o || "classic";
  let body = "";
  let viewClass = "km-v-" + view;
  const activeTab = view === "markets" ? "trade" : view;
  const tabBar =
    '<nav class="km-tab">' +
    KIT_SCREENS.filter((screen) => screen[0] !== "markets")
      .map(
        (screen) =>
          '<span class="' +
          (screen[0] === activeTab ? "on" : "") +
          '">' +
          icon(ICONS[screen[0]], 20) +
          "<s>" +
          NAV_LABELS[screen[0]] +
          "</s></span>",
      )
      .join("") +
    "</nav>";
  const header =
    '<div class="km-hd"><span class="km-ib">' +
    icon(ICONS.back, 18) +
    '</span><span class="kt-pair">' +
    logo("btc") +
    "<b>" +
    (perps ? "BTC-PERP" : "BTC / USDC") +
    "</b>" +
    icon(ICONS.chev, 14) +
    '</span><span class="km-ib">' +
    icon(ICONS.star, 17) +
    "</span></div>";
  const price =
    '<div class="km-px"><b class="kt-big">67,412.5</b><span class="kt-pill">' +
    change(1.84) +
    " 24h</span></div>";
  if (view === "markets") {
    body =
      '<div class="km-hd"><b class="kt-ttl">Markets</b><span class="km-ib">' +
      icon(ICONS.star, 17) +
      '</span></div><div class="km-srch">' +
      icon(ICONS.search, 15) +
      'Search markets</div><div class="kt-chips"><span class="kt-chip on">All</span><span class="kt-chip">Perps</span><span class="kt-chip">Spot</span><span class="kt-chip">Stocks</span></div><div class="km-list">' +
      MARKETS.slice(0, 8)
        .map(
          (market, i) =>
            '<div class="km-row"><span class="kt-as">' +
            logo(market[0]) +
            "<span><b>" +
            market[0] +
            "</b><small>" +
            market[1] +
            "</small></span></span>" +
            sparkline(5 + i * 3, market[3] >= 0) +
            '<span class="km-r"><b>' +
            fixed(market[2], market[4]) +
            "</b><small>" +
            change(market[3]) +
            "</small></span></div>",
        )
        .join("") +
      "</div>";
  } else if (view === "portfolio") {
    body =
      '<div class="km-hero"><div class="km-hd"><i class="kt-av">K</i><b>My Portfolio</b><span class="km-add">' +
      icon(ICONS.plus, 16) +
      '</span></div><b class="kt-big">37,872.00</b><span class="kt-pill"><i class="kt-up">+482.93 (1.29%)</i></span><div class="kt-cv">' +
      chart(9, 40, 37872, 0, { bare: true, h: 130 }) +
      '</div><div class="kt-tf"><span>1D</span><span class="on">1W</span><span>1M</span><span>1Y</span><span>All</span></div></div><div class="km-sheet"><div class="kt-oh km-oh"><span>Asset</span><span>Price (USD)</span><span>Value (USD)</span></div>' +
      MARKETS.slice(0, 4)
        .map((market, i) => {
          const held = [0.25, 2.4, 31, 120][i];
          return (
            '<div class="km-row"><span class="kt-as">' +
            logo(market[0]) +
            "<span><b>" +
            market[0] +
            "</b><small>" +
            market[1] +
            '</small></span></span><span class="km-r"><b>' +
            fixed(market[2], market[4]) +
            "</b><small>" +
            change(market[3]) +
            '</small></span><span class="km-r"><b>' +
            fixed(held * market[2]) +
            "</b><small>" +
            held +
            " " +
            market[0] +
            "</small></span></div>"
          );
        })
        .join("") +
      "</div>";
  } else if (view === "swap") {
    body =
      '<div class="km-hd"><b class="kt-ttl">Swap</b><span class="km-ib">' +
      icon("M12 8v4l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z", 17) +
      '</span></div><div class="km-pad">' +
      swapCard() +
      "</div>";
  } else if (view === "copy") {
    body =
      '<div class="km-hd"><b class="kt-ttl">Top Traders</b></div><div class="kt-chips"><span class="kt-chip on">Top return</span><span class="kt-chip">Low drawdown</span><span class="kt-chip">Most copied</span></div><div class="km-list km-gap">' +
      TRADERS.map(
        (trader, i) =>
          '<div class="kt-p km-ld"><i class="kt-av">' +
          trader[0].charAt(0).toUpperCase() +
          '</i><span class="km-ln"><b>' +
          trader[0] +
          "</b><small>" +
          trader[5] +
          ", " +
          trader[2] +
          " copiers</small></span>" +
          sparkline(31 + i * 7, true) +
          '<span class="km-r"><b class="kt-up">+' +
          trader[1].toFixed(1) +
          "%</b><small>30d</small></span></div>",
      ).join("") +
      "</div>";
  } else if (view === "predict") {
    body =
      '<div class="km-hd"><b class="kt-ttl">Predictions</b><span class="km-ib">' +
      icon(ICONS.search, 17) +
      '</span></div><div class="kt-chips"><span class="kt-chip on">Trending</span><span class="kt-chip">Macro</span><span class="kt-chip">Crypto</span><span class="kt-chip">Stocks</span></div><div class="km-list km-gap">' +
      EVENTS.slice(0, 3)
        .map((event) => eventCard(event, 9, lite))
        .join("") +
      "</div>";
  } else if (lite) {
    viewClass += " lite";
    body =
      header +
      price +
      '<div class="kt-cv tall">' +
      chart(23, 40, 67412.5, 1, { bare: true, h: 230 }) +
      '</div><div class="kt-tf"><span>1H</span><span class="on">1D</span><span>1W</span><span>1M</span><span>1Y</span></div><div class="km-facts"><span><small>Your position</small><b>' +
      (perps ? "0.250 BTC, 5x" : "0.2500 BTC") +
      '</b></span><span><small>Profit (USD)</small><b class="kt-up">+308.13</b></span></div><div class="km-cta"><span class="kt-btn kt-buy">' +
      (perps ? "Up" : "Buy") +
      '</span><span class="kt-btn kt-sell">' +
      (perps ? "Down" : "Sell") +
      "</span></div>";
  } else if (layout === "mirror") {
    const book = bookSides(6, 67412.5, 1);
    viewClass += " side";
    body =
      header +
      '<div class="km-strip">' +
      price +
      '<div class="kt-cv">' +
      chart(23, 30, 67412.5, 1, { bare: true, h: 60 }) +
      '</div></div><div class="km-split"><div class="km-tk">' +
      (perps
        ? '<div class="kt-mg"><span class="kt-mini">Cross</span><span class="kt-mini">10x</span></div>'
        : "") +
      '<div class="kt-sg"><span class="on">' +
      (perps ? "Long" : "Buy") +
      "</span><span>" +
      (perps ? "Short" : "Sell") +
      '</span></div><div class="kt-f"><small>Price</small><b>67,412.5</b></div><div class="kt-f"><small>Size</small><b>0.250</b></div>' +
      sizeSlider(40) +
      '<div class="kt-sum"><span>Available</span><b>12,480.00</b></div><div class="kt-sum"><span>Order value</span><b>16,853.13</b></div><div class="kt-btn kt-buy">' +
      (perps ? "Long BTC" : "Buy BTC") +
      '</div></div><div class="km-ob"><div class="kt-oh"><span>Price</span><span>Size</span></div>' +
      book.asks +
      '<div class="kt-mid"><b class="kt-up">67,412.5</b></div>' +
      book.bids +
      '</div></div><div class="km-posb"><span class="kt-tabs in"><span class="on">' +
      (perps ? "Positions <em>3</em>" : "Balances") +
      "</span><span>Orders <em>2</em></span></span></div>";
  } else if (layout === "wide") {
    body =
      header +
      price +
      '<div class="kt-cv tall w">' +
      chart(23, 40, 67412.5, 1, { h: 220 }) +
      '</div><div class="kt-tf"><span>15m</span><span class="on">1h</span><span>4h</span><span>1D</span><span>1W</span></div><div class="km-facts four">' +
      (perps
        ? [
            ["Mark", "67,414.2"],
            ["Funding", "0.0100%"],
            ["24h Volume", "1.84B"],
            ["Open Interest", "912.4M"],
          ]
        : [
            ["24h High", "68,104.0"],
            ["24h Low", "65,870.5"],
            ["24h Volume", "412.6M"],
            ["Market Cap", "1.33T"],
          ]
      )
        .map((fact) => "<span><small>" + fact[0] + "</small><b>" + fact[1] + "</b></span>")
        .join("") +
      '</div><div class="km-cta"><span class="kt-btn kt-buy">' +
      (perps ? "Long" : "Buy") +
      '</span><span class="kt-btn kt-sell">' +
      (perps ? "Short" : "Sell") +
      "</span></div>";
  } else {
    const book = bookSides(6, 67412.5, 1);
    body =
      header +
      price +
      '<div class="kt-cv">' +
      chart(23, 40, 67412.5, 1, { h: 170 }) +
      '</div><div class="kt-tf"><span>15m</span><span class="on">1h</span><span>4h</span><span>1D</span><span>1W</span></div><div class="km-bkh"><span class="kt-tabs in"><span class="on">Order Book</span><span>Trades</span><span>' +
      (perps ? "Positions <em>3</em>" : "Balances") +
      '</span></span></div><div class="km-bk"><div>' +
      book.bids +
      "</div><div>" +
      book.asks +
      '</div></div><div class="km-cta"><span class="kt-btn kt-buy">' +
      (perps ? "Long" : "Buy") +
      '</span><span class="kt-btn kt-sell">' +
      (perps ? "Short" : "Sell") +
      "</span></div>";
  }
  return (
    '<div class="kt-ph"><div class="km-sb"><b>9:41</b><span><i></i><i></i><i></i><u></u></span></div><div class="km-v ' +
    viewClass +
    '">' +
    body +
    "</div>" +
    tabBar +
    "</div>"
  );
}

function blockBody(options: PreviewOptions) {
  const product = options.p;
  switch (options.v) {
    case "b-book":
      return orderBook(7);
    case "b-ticket":
      return orderTicket(product);
    case "b-lite":
      return liteTicket(product);
    case "b-event":
      return eventCard(EVENTS[0], 9, true);
    case "b-chart":
      return priceChart(product, 60);
    case "b-pos":
      return positions(product);
    case "b-leader":
      return traderCard(TRADERS[0], 0);
    default:
      return swapCard();
  }
}

/** The preview markup for a mount signature. */
export function kitPreviewHtml(signature: KitPreviewSignature) {
  const kit = KITS.find((candidate) => candidate.id === signature.k) || KITS[0];
  const mode = signature.m || kit.mode;
  const accent = normaliseHex(signature.a) || kit.accent;
  const upDown = UP_DOWN_COLOURS[signature.u || kit.ud] || [
    accent,
    mode === "light" ? "#a3a3a3" : "#5c5c5c",
  ];
  const style =
    "--k-accent:" +
    accent +
    ";--k-on:" +
    contrastOn(accent) +
    ";--k-up:" +
    upDown[0] +
    ";--k-down:" +
    upDown[1] +
    ";--k-r:" +
    (signature.r == null ? kit.r : signature.r) +
    "px";
  const options: PreviewOptions = {
    v: signature.v,
    x: signature.x || "pro",
    p: signature.p || "perps",
    o: signature.o || kit.o,
  };
  const attributes =
    ' data-kit="' +
    kit.id +
    '" data-mode="' +
    mode +
    '" data-den="' +
    (signature.n || "comfortable") +
    '" data-chart="' +
    (signature.c || kit.chart) +
    '" data-x="' +
    options.x +
    '" data-o="' +
    options.o +
    '" data-ud="' +
    (signature.u || kit.ud) +
    '" style="' +
    style +
    '"';
  if (signature.d === "m") {
    return '<div class="kt kt-m" data-w="320" data-h="660"' + attributes + ">" + mobileBody(options) + "</div>";
  }
  if (String(signature.v).indexOf("b-") === 0) {
    return '<div class="kt kt-b kt-' + signature.v + '"' + attributes + ">" + blockBody(options) + "</div>";
  }
  return '<div class="kt kt-d" data-w="1120" data-h="700"' + attributes + ">" + desktopBody(options) + "</div>";
}
