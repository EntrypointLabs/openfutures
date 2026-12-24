/** Monday 00:00 UTC of the first points week. */
export const SEASON_START = Date.UTC(2026, 8, 21);

export const REFERRAL_CODE = "KAITRADES";
export const YOUR_HANDLE = "kai.trades";

export type PointSourceKey = "trading" | "ref";

export interface PointSource {
  key: PointSourceKey;
  /** Tab and column name. */
  label: string;
  /** Board title. */
  board: string;
  /** Column heading for the people ranked on the board. */
  who: string;
  /** Points a top trader earns from this source in a converted week. */
  weeklyPoints: number;
  /** Score a top trader builds from this source in the live week. */
  liveScore: number;
  /** Share of traders who earn anything from this source in a given week. */
  activeShare: number;
}

export const POINT_SOURCES: PointSource[] = [
  {
    key: "trading",
    label: "Trading",
    board: "Trading",
    who: "Trader",
    weeklyPoints: 22000,
    liveScore: 17199059,
    activeShare: 0.97,
  },
  {
    key: "ref",
    label: "Referrals",
    board: "Referral",
    who: "Referrer",
    weeklyPoints: 3000,
    liveScore: 1250000,
    activeShare: 0.45,
  },
];

/** Points the signed-in trader earned per source in each converted week, oldest first. */
export const YOUR_WEEKLY_POINTS: number[][] = [
  [2300, 500],
  [3560, 620],
];
/** The signed-in trader's score per source in the live week. */
export const YOUR_LIVE_SCORES = [645210, 21900];

export const LEADERBOARD_SIZE = 120;

export const TRADER_HANDLES = [
  "tardfi",
  "crypto",
  "b1gbicep",
  "Kimera",
  "maven",
  "satoshi.sol",
  "perp.queen",
  "deltaneutral",
  "nightowl",
  "hodl4ever",
  "fundingfarmer",
  "basisbob",
  "longgamma",
  "vol.smile",
  "kaito",
  "moonboi",
  "sigma.trades",
  "anon.eth",
  "gigabrain",
  "liqhunter",
];
