import { LOGOS } from "@/assets/logos";
import type { Market, Order, Venue } from "@openfutures/core";

export interface SpotMarket extends Market {
  spot: true;
  /** Market capitalisation, preformatted. Missing for tokenised stocks, funds and currencies. */
  cap?: string;
}

export interface SpotVenue extends Venue {
  spot: true;
}

export interface Holding {
  sym: string;
  qty: number;
  /** Average cost per unit in USDC. */
  avg: number;
}

type SpotMarketSeed = Pick<SpotMarket, "sym" | "name" | "price" | "chg" | "vol" | "cap" | "cat"> & {
  venues: string[];
};

const SPOT_MARKET_SEEDS: SpotMarketSeed[] = [
  {
    sym: "BTC",
    name: "Bitcoin",
    price: 86346.4,
    chg: 3.64,
    vol: "$2.84B",
    cap: "$1.72T",
    cat: "Crypto",
    venues: ["binance", "coinbase", "kraken", "hyperliquid", "uniswap"],
  },
  {
    sym: "ETH",
    name: "Ethereum",
    price: 2012.28,
    chg: 1.02,
    vol: "$1.31B",
    cap: "$243B",
    cat: "Crypto",
    venues: ["binance", "coinbase", "kraken", "hyperliquid", "uniswap"],
  },
  {
    sym: "SOL",
    name: "Solana",
    price: 128.42,
    chg: 2.98,
    vol: "$412.5M",
    cap: "$70.1B",
    cat: "Crypto",
    venues: ["binance", "coinbase", "kraken", "jupiter"],
  },
  {
    sym: "SUI",
    name: "Sui",
    price: 2.41,
    chg: 5.05,
    vol: "$96.2M",
    cap: "$8.6B",
    cat: "Crypto",
    venues: ["binance", "coinbase", "kraken"],
  },
  {
    sym: "HYPE",
    name: "Hyperliquid",
    price: 31.18,
    chg: 1.72,
    vol: "$74.9M",
    cap: "$10.4B",
    cat: "Crypto",
    venues: ["hyperliquid", "kraken"],
  },
  {
    sym: "PEPE",
    name: "Pepe",
    price: 0.00000712,
    chg: 4.21,
    vol: "$58.3M",
    cap: "$3.0B",
    cat: "Crypto",
    venues: ["binance", "coinbase", "uniswap"],
  },
  {
    sym: "XRP",
    name: "XRP",
    price: 2.06,
    chg: -1.38,
    vol: "$188.4M",
    cap: "$123B",
    cat: "Crypto",
    venues: ["binance", "coinbase", "kraken"],
  },
  {
    sym: "DOGE",
    name: "Dogecoin",
    price: 0.1621,
    chg: -0.84,
    vol: "$92.7M",
    cap: "$24.4B",
    cat: "Crypto",
    venues: ["binance", "coinbase", "kraken"],
  },
  {
    sym: "NVDA",
    name: "Nvidia",
    price: 182.4,
    chg: 1.84,
    vol: "$28.6M",
    cat: "Stocks",
    venues: ["kraken", "jupiter"],
  },
  {
    sym: "TSLA",
    name: "Tesla",
    price: 438.2,
    chg: -2.1,
    vol: "$24.1M",
    cat: "Stocks",
    venues: ["kraken", "jupiter"],
  },
  {
    sym: "AAPL",
    name: "Apple",
    price: 256.1,
    chg: 0.36,
    vol: "$9.8M",
    cat: "Stocks",
    venues: ["kraken", "jupiter"],
  },
  {
    sym: "SPY",
    name: "S&P 500 ETF",
    price: 671.3,
    chg: 0.42,
    vol: "$31.4M",
    cat: "Indices",
    venues: ["kraken", "jupiter"],
  },
  {
    sym: "QQQ",
    name: "Nasdaq 100 ETF",
    price: 604.8,
    chg: 0.68,
    vol: "$22.7M",
    cat: "Indices",
    venues: ["kraken", "jupiter"],
  },
  {
    sym: "DIA",
    name: "Dow Jones ETF",
    price: 464.1,
    chg: -0.12,
    vol: "$4.2M",
    cat: "Indices",
    venues: ["kraken", "jupiter"],
  },
  {
    sym: "XAU",
    name: "Gold",
    price: 3862.1,
    chg: 0.35,
    vol: "$118.6M",
    cat: "Commodities",
    venues: ["binance", "kraken", "uniswap"],
  },
  {
    sym: "EUR",
    name: "Euro",
    price: 1.1712,
    chg: 0.12,
    vol: "$64.5M",
    cat: "Forex",
    venues: ["coinbase", "kraken", "uniswap", "jupiter"],
  },
  {
    sym: "GBP",
    name: "British Pound",
    price: 1.3468,
    chg: -0.08,
    vol: "$12.3M",
    cat: "Forex",
    venues: ["kraken", "uniswap"],
  },
  {
    sym: "JPY",
    name: "Japanese Yen",
    price: 0.006774,
    chg: -0.21,
    vol: "$8.1M",
    cat: "Forex",
    venues: ["kraken", "uniswap"],
  },
];

/** Spot pairs are quoted against USDC, trade unlevered, and report volume where perps report open interest. */
export const SPOT_MARKETS: SpotMarket[] = SPOT_MARKET_SEEDS.map((market) => ({
  ...market,
  spot: true,
  max: 1,
  oi: market.vol,
  base: market.price,
  chg0: market.chg,
}));

const SPOT_VENUE_SEEDS: Omit<Venue, "logo">[] = [
  { id: "binance", name: "Binance", off: 0.06, fee: 0.1, mul: 1.5, fund: 0, spr: 0.3 },
  { id: "coinbase", name: "Coinbase", off: 0.12, fee: 0.25, mul: 1, fund: 0, spr: 0.5 },
  { id: "kraken", name: "Kraken", off: 0.18, fee: 0.26, mul: 0.7, fund: 0, spr: 0.6 },
  {
    id: "hyperliquid",
    logoKey: "hype",
    name: "Hyperliquid",
    off: -0.08,
    fee: 0.07,
    mul: 0.6,
    fund: 0,
    spr: 0.7,
  },
  { id: "uniswap", name: "Uniswap", off: 0.22, fee: 0.3, mul: 0.55, fund: 0, spr: 1 },
  { id: "jupiter", name: "Jupiter", off: 0.14, fee: 0.1, mul: 0.5, fund: 0, spr: 0.9 },
];

export const SPOT_VENUES: SpotVenue[] = SPOT_VENUE_SEEDS.map((venue) => ({
  ...venue,
  logo: LOGOS[venue.logoKey || venue.id],
  spot: true,
}));

export const SPOT_HOLDINGS: Holding[] = [
  { sym: "BTC", qty: 0.0124, avg: 79810 },
  { sym: "ETH", qty: 0.62, avg: 1884.5 },
  { sym: "SOL", qty: 8.5, avg: 141.2 },
  { sym: "NVDA", qty: 2, avg: 168.9 },
  { sym: "XAU", qty: 0.05, avg: 3711 },
];

export const SPOT_ORDERS: Order[] = [
  {
    id: "so1",
    sym: "SOL",
    venue: "coinbase",
    side: "long",
    type: "Limit",
    price: 121.5,
    qty: 4,
    filled: 0,
    placed: "Oct 2, 09:31",
  },
  {
    id: "so2",
    sym: "XAU",
    venue: "kraken",
    side: "short",
    type: "Limit",
    price: 3990,
    qty: 0.02,
    filled: 0,
    placed: "Oct 1, 16:48",
  },
];
