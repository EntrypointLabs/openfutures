import { seededRandom } from "./random";
import type { CategoryId, Market, MarketCategory, Outcome, Source } from "./types";

const HOUR = 3600e3;
const DAY = 24 * HOUR;

/** The simulated feed starts at this instant, whatever the wall clock says. */
export const FEED_START = Date.UTC(2026, 11, 6, 17, 0, 0);

export const CATEGORIES: { id: CategoryId; label: string; icon?: string }[] = [
  { id: "all", label: "Trending", icon: "trend" },
  { id: "live", label: "Live", icon: "live" },
  { id: "ending", label: "Ending Soon", icon: "clock" },
  { id: "crypto", label: "Crypto" },
  { id: "sports", label: "Sports" },
  { id: "economy", label: "Economy" },
  { id: "markets", label: "Markets" },
  { id: "music", label: "Music" },
  { id: "culture", label: "Culture" },
];

export const CATEGORY_LABEL: Record<MarketCategory, string> = {
  crypto: "Crypto",
  sports: "Sports",
  economy: "Economy",
  markets: "Markets",
  music: "Music",
  culture: "Culture",
};

type SourceSeed = Omit<Source, "markets" | "vol">;
const SOURCE_SEEDS: SourceSeed[] = [
  { id: "spotify", name: "Spotify Charts", sub: "charts.spotify.com", read: 15 },
  { id: "chainlink", name: "Chainlink", sub: "Chainlink BTC/USD", read: 2 },
  { id: "match", name: "Match feed", sub: "Live match feed", read: 2 },
  { id: "pyth", name: "Pyth", sub: "Pyth price feeds", read: 1 },
  { id: "nba", name: "Game feed", sub: "Live basketball feed", read: 3 },
  { id: "fed", name: "Federal Reserve", sub: "federalreserve.gov", read: 46 },
  { id: "bls", name: "BLS", sub: "bls.gov CPI release", read: 58 },
  { id: "nasdaq", name: "Nasdaq", sub: "Nasdaq official close", read: 4 },
  { id: "boxoffice", name: "Box Office", sub: "Weekend box office report", read: 320 },
];

type OutcomeSeed = Omit<Outcome, "vol" | "flash">;
type MarketSeed = Omit<Market, "closes" | "vol24" | "liq" | "traders" | "outcomes"> & {
  /** Time from the start of the feed until the market closes. */
  dur: number;
  outcomes: OutcomeSeed[];
};

function binary(p: number, d: number): OutcomeSeed[] {
  return [{ id: "yes", name: "Yes", p, d }];
}

const MARKET_SEEDS: MarketSeed[] = [
  {
    id: "ars-bha",
    q: "Will Arsenal beat Brighton?",
    cat: "sports",
    type: "binary",
    source: "match",
    icon: { glyph: "ball" },
    vol: 3.41e6,
    dur: 22 * 60e3 + 11e3,
    closesLabel: "Full time",
    live: { label: "Live, 67'", score: "ARS 2 - 1 BHA", clock: "67'" },
    focus: "yes",
    focusName: "Arsenal",
    outcomes: binary(0.72, 2.5),
    rules:
      "Resolves Yes if Arsenal win the match in regular time, including stoppage time. A draw or a Brighton win resolves No. Settled from the live match feed at the final whistle.",
  },
  {
    id: "sol-130",
    q: "SOL above $130 at Dec 8, 00:00 UTC?",
    cat: "crypto",
    type: "binary",
    source: "pyth",
    icon: { coin: "SOL" },
    vol: 2.86e6,
    dur: DAY + 7 * HOUR,
    closesLabel: "Dec 8, 00:00 UTC",
    focus: "yes",
    outcomes: binary(0.40687, 2.0),
    rules:
      "Resolves Yes if the Pyth SOL/USD price is strictly above $130.00 at Dec 8, 00:00 UTC. Otherwise resolves No.",
  },
  {
    id: "btc-dec31",
    q: "Bitcoin price on Dec 31?",
    cat: "crypto",
    type: "multi",
    source: "chainlink",
    icon: { coin: "BTC" },
    vol: 2.21e6,
    dur: 24 * DAY + 11 * HOUR,
    closesLabel: "Dec 31, 00:00 UTC",
    focus: "85-90",
    outcomes: [
      { id: "lt80", name: "Below $80K", p: 0.07, d: -0.4 },
      { id: "80-85", name: "$80K to $85K", p: 0.19, d: -0.8 },
      { id: "85-90", name: "$85K to $90K", p: 0.4, d: 0.5 },
      { id: "90-95", name: "$90K to $95K", p: 0.22, d: 0.6 },
      { id: "gt95", name: "Above $95K", p: 0.12, d: 0.1 },
    ],
    rules:
      "Resolves to the range containing the Chainlink BTC/USD price at Dec 31, 00:00 UTC. Range lower bounds are inclusive.",
  },
  {
    id: "sol-200",
    q: "When will SOL hit $200?",
    cat: "crypto",
    type: "multi",
    source: "pyth",
    icon: { coin: "SOL" },
    vol: 1.48e6,
    dur: 388 * DAY + 10 * HOUR,
    closesLabel: "Dec 31, 2027",
    focus: "jun27",
    outcomes: [
      { id: "mar27", name: "March 31, 2027", p: 0.11, d: 0.2 },
      { id: "jun27", name: "June 30, 2027", p: 0.27, d: 0.3 },
      { id: "sep27", name: "September 30, 2027", p: 0.38, d: -0.2 },
      { id: "dec27", name: "December 31, 2027", p: 0.49, d: 0.4 },
    ],
    independent: true,
    rules:
      "Each date resolves Yes if the Pyth SOL/USD price trades at or above $200.00 at any time on or before that date.",
  },
  {
    id: "spotify-dec12",
    q: "Who will be #1 on Spotify Global on Dec 12?",
    cat: "music",
    type: "multi",
    source: "spotify",
    icon: { glyph: "music" },
    vol: 1.24e6,
    dur: 5 * DAY + 1 * HOUR,
    closesLabel: "Dec 12, 00:00 UTC",
    focus: "slow-burn",
    outcomes: [
      { id: "velvet", name: "Velvet", p: 0.52, d: -1.8 },
      { id: "slow-burn", name: "Slow Burn", p: 0.34, d: 2.5 },
      { id: "paper-moons", name: "Paper Moons", p: 0.11, d: -0.6 },
    ],
    rules:
      "Resolves to the track listed at position 1 on the Spotify Daily Top Songs Global chart published for Dec 12.",
  },
  {
    id: "fed-dec",
    q: "Fed decision in December?",
    cat: "economy",
    type: "multi",
    source: "fed",
    icon: { glyph: "bank" },
    vol: 1.12e6,
    dur: 4 * DAY + 2 * HOUR,
    closesLabel: "Dec 10, 19:00 UTC",
    focus: "cut25",
    outcomes: [
      { id: "cut50", name: "50 bps cut", p: 0.04, d: -0.3 },
      { id: "cut25", name: "25 bps cut", p: 0.81, d: 1.2 },
      { id: "hold", name: "No change", p: 0.15, d: -0.9 },
    ],
    rules:
      "Resolves to the change in the federal funds target range announced after the December FOMC meeting.",
  },
  {
    id: "us100-25k",
    q: "US100 closes above 25,000 on Dec 12?",
    cat: "markets",
    type: "binary",
    source: "nasdaq",
    icon: { glyph: "chart" },
    vol: 0.94e6,
    dur: 5 * DAY + 4 * HOUR,
    closesLabel: "Dec 12, 21:00 UTC",
    focus: "yes",
    outcomes: binary(0.36, 1.4),
    rules:
      "Resolves Yes if the Nasdaq 100 official closing value on Dec 12 is strictly above 25,000.",
  },
  {
    id: "lal-bos",
    q: "Lakers vs Celtics: who wins?",
    cat: "sports",
    type: "multi",
    source: "nba",
    icon: { glyph: "hoop" },
    vol: 0.88e6,
    dur: 48 * 60e3,
    closesLabel: "Final buzzer",
    live: { label: "Live, Q3 04:12", score: "LAL 78 - 74 BOS", clock: "Q3 04:12" },
    focus: "lal",
    outcomes: [
      { id: "lal", name: "Lakers", p: 0.58, d: 3.1 },
      { id: "bos", name: "Celtics", p: 0.42, d: -3.1 },
    ],
    rules:
      "Resolves to the team that wins the game, including overtime. Settled from the live game feed.",
  },
  {
    id: "cpi-nov",
    q: "US CPI for November above 3.0%?",
    cat: "economy",
    type: "binary",
    source: "bls",
    icon: { glyph: "doc" },
    vol: 0.71e6,
    dur: 3 * DAY + 20 * HOUR,
    closesLabel: "Dec 10, 13:30 UTC",
    focus: "yes",
    outcomes: binary(0.44, -1.1),
    rules:
      "Resolves Yes if the year over year CPI for November, as first published by the BLS, is above 3.0%.",
  },
  {
    id: "xau-3900",
    q: "Gold above $3,900 on Dec 12?",
    cat: "markets",
    type: "binary",
    source: "pyth",
    icon: { coin: "XAU", glyph: "chart" },
    vol: 0.62e6,
    dur: 5 * DAY + 7 * HOUR,
    closesLabel: "Dec 12, 00:00 UTC",
    focus: "yes",
    outcomes: binary(0.31, 0.8),
    rules:
      "Resolves Yes if the Pyth XAU/USD price is strictly above $3,900.00 at Dec 12, 00:00 UTC.",
  },
  {
    id: "boxoffice",
    q: "Top opening weekend film in December?",
    cat: "culture",
    type: "multi",
    source: "boxoffice",
    icon: { glyph: "film" },
    vol: 0.41e6,
    dur: 22 * DAY + 3 * HOUR,
    closesLabel: "Dec 29, 00:00 UTC",
    focus: "northern",
    outcomes: [
      { id: "northern", name: "Northern Lights", p: 0.46, d: 1.9 },
      { id: "last-orbit", name: "The Last Orbit", p: 0.33, d: -1.2 },
      { id: "harbor", name: "Harbor Street", p: 0.14, d: -0.4 },
      { id: "other", name: "Another film", p: 0.07, d: -0.3 },
    ],
    rules:
      "Resolves to the film with the highest domestic opening weekend gross among December wide releases.",
  },
  {
    id: "btc-hour",
    q: "BTC up or down this hour?",
    cat: "crypto",
    type: "binary",
    source: "chainlink",
    icon: { coin: "BTC" },
    vol: 0.3e6,
    dur: 31 * 60e3 + 40e3,
    closesLabel: "Top of the hour",
    live: { label: "Live", clock: "Live" },
    focus: "yes",
    yesLabel: "Up",
    noLabel: "Down",
    outcomes: binary(0.55, 4.2),
    rules:
      "Resolves Up if the Chainlink BTC/USD price at the top of the hour is above the price at the start of the hour. Otherwise resolves Down.",
  },
];

export function createMarkets(): Market[] {
  return MARKET_SEEDS.map(({ dur, outcomes, ...seed }) => {
    const total = outcomes.reduce((sum, outcome) => sum + outcome.p, 0);
    return {
      ...seed,
      icon: { ...seed.icon },
      live: seed.live && { ...seed.live },
      closes: FEED_START + dur,
      vol24: Math.round(seed.vol * (0.18 + seededRandom(seed.id)() * 0.2)),
      liq: Math.round(seed.vol * (0.06 + seededRandom(seed.id + "l")() * 0.05)),
      traders: Math.round(seed.vol / (310 + seededRandom(seed.id + "t")() * 240)),
      outcomes: outcomes.map((outcome) => ({
        ...outcome,
        vol: Math.round(seed.vol * (seed.type === "binary" ? 1 : outcome.p / total)),
      })),
    };
  });
}

export function createSources(markets: Market[]): Source[] {
  return SOURCE_SEEDS.map((seed) => {
    const settled = markets.filter((market) => market.source === seed.id);
    return {
      ...seed,
      markets: settled.length,
      vol: settled.reduce((sum, market) => sum + market.vol, 0),
    };
  });
}

/** Headline and publication pairs shown on a market's News tab, by category. */
export const NEWS: Record<MarketCategory, [string, string][]> = {
  crypto: [
    ["Options desks price a wider range into the close", "Chart Room"],
    ["Spot volume climbs while funding stays positive", "Tape Notes"],
    ["Large holders add on the dip, exchange balances fall", "The Daily Ledger"],
    ["Analysts split on whether the breakout holds", "Open Interest"],
  ],
  sports: [
    ["Second half under way with the hosts pressing high", "Pitchside Wire"],
    ["Manager makes a double change on the hour", "Pitchside Wire"],
    ["Expected goals model still favours the home side", "The Numbers Desk"],
    ["Late fitness test passed, key starter stays on", "Matchday Brief"],
  ],
  economy: [
    ["Rate futures hold steady ahead of the release", "The Daily Ledger"],
    ["Economists trim forecasts after a soft survey", "Macro Notes"],
    ["Bond yields drift lower into the decision", "Tape Notes"],
    ["What the last three prints did to this market", "The Numbers Desk"],
  ],
  markets: [
    ["Index futures edge higher in early trade", "Tape Notes"],
    ["Breadth improves as megacaps pause", "Chart Room"],
    ["Dealers flag heavy positioning near the strike", "Open Interest"],
    ["Volatility gauge slips to a two week low", "The Daily Ledger"],
  ],
  music: [
    ["Daily streams tighten at the top of the chart", "Chart Room"],
    ["New release lands a strong first weekend", "Liner Notes"],
    ["Playlist adds lift the challenger overnight", "Liner Notes"],
    ["Radio play points to a late surge", "The Numbers Desk"],
  ],
  culture: [
    ["Advance ticket sales beat early tracking", "The Numbers Desk"],
    ["Critics scores land ahead of opening night", "Liner Notes"],
    ["Premium screens sell out in major cities", "The Daily Ledger"],
    ["Tracking services lift their weekend range", "Chart Room"],
  ],
};

export const TRADER_HANDLES = [
  "kai.trades",
  "0xmira",
  "lowtide",
  "nora.sol",
  "quietalpha",
  "deltahedge",
  "0xjun",
  "marlow",
  "paperhands22",
  "oddsmaker",
  "tess.eth",
  "rhoneg",
  "basisbot",
  "ines.fi",
  "0xkoda",
  "slowmoney",
  "vega.long",
  "thirdbase",
  "halcyon",
  "pip.counter",
];

export const SAMPLE_COMMENTS = [
  "Spread has been tight all day, fills are easy at size.",
  "Waiting for the next source update before adding more.",
  "Sized in small. Will add if this drifts a few cents lower.",
  "Volume picked up a lot over the last hour.",
  "Rules are clear on this one, settlement should be quick.",
  "Book looks thin above the last price, careful with market orders.",
  "Took some profit here, keeping a small runner into the close.",
  "Price moved before the feed did. Someone is early or wrong.",
  "Holding through resolution. The odds still look a little low to me.",
  "Other side of this trade pays better if you can stomach the wait.",
];
