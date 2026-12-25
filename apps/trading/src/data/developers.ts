import { DAY_MS } from "@openfutures/core";

export const HOUR_MS = 3_600_000;
export const MINUTE_MS = 60_000;

export type DevEnv = "test" | "live";

export const PAGE_IDS = [
  "overview",
  "analytics",
  "markets",
  "users",
  "treasury",
  "policies",
  "copy",
  "agents",
  "mcp",
  "kits",
  "keys",
  "webhooks",
  "logs",
  "team",
  "security",
  "settings",
] as const;
export type PageId = (typeof PAGE_IDS)[number];

/** Signed-in console member the simulated session belongs to. */
export const CURRENT_MEMBER = "kai.trades";
export const DEFAULT_APP_NAME = "Halo Markets";

export const NAV_ICONS: Record<PageId | "reference", string> = {
  overview: "M4 4h7v7H4zM13 4h7v4h-7zM13 10h7v10h-7zM4 13h7v7H4z",
  analytics: "M4 20V11M10 20V5M16 20v-6M21 20H3M16 9l3-3",
  markets: "M3 17l6-6 4 4 8-8M15 7h6v6",
  users:
    "M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 18.5V20M10 11.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM20 20v-1.5a3.5 3.5 0 0 0-2.5-3.35M15.5 4.65a3.5 3.5 0 0 1 0 6.7",
  treasury: "M3 21h18M5 21v-9M10 21v-9M14 21v-9M19 21v-9M2 10l10-6 10 6z",
  policies: "M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6zM9 12l2 2 4-4",
  keys: "M14.5 9.5a4 4 0 1 1-8 0 4 4 0 0 1 8 0zM13.4 12.4 21 20M18 17l2-2M16 15l2-2",
  agents: "M7 7h10v10H7zM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4",
  mcp: "M9 3v5M15 3v5M7 8h10v3a5 5 0 0 1-10 0zM12 16v5",
  webhooks:
    "M9 7.5a3 3 0 1 1 4.5 2.6L16 15M6.8 13.2 4.4 17.4a3 3 0 1 0 5.1 3M11 18h6a3 3 0 1 0 0-.1",
  logs: "M6 3h9l4 4v14H6zM9 10h7M9 14h7M9 18h4",
  reference: "M5 4h9a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM9 9h4M9 13h4",
  team: "M8 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2 20v-1a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v1M16 4.5a3.5 3.5 0 0 1 0 6.5M22 20v-1a4 4 0 0 0-3-3.85",
  security: "M6 10V8a6 6 0 0 1 12 0v2M5 10h14v11H5zM12 14v3",
  settings: "M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0M16 4v4M10 10v4M18 16v4",
  copy: "M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 19a6 6 0 0 1 12 0M18 8v6M15 11h6",
  kits: "M4 5h10v8H4zM14 9h6v10H10v-6M7 16v3",
};

export const NAV_GROUPS: [title: string, pages: [id: PageId, label: string][]][] = [
  [
    "Build",
    [
      ["overview", "Overview"],
      ["analytics", "Analytics"],
      ["markets", "Markets"],
      ["users", "Users"],
      ["treasury", "Treasury"],
      ["policies", "Policies"],
      ["copy", "Copy Trading"],
    ],
  ],
  [
    "Agents",
    [
      ["agents", "Agents"],
      ["mcp", "MCP Server"],
    ],
  ],
  [
    "Developers",
    [
      ["kits", "UI Kits"],
      ["keys", "API Keys"],
      ["webhooks", "Webhooks"],
      ["logs", "Logs"],
    ],
  ],
  [
    "Organization",
    [
      ["team", "Team"],
      ["security", "Security"],
      ["settings", "Settings"],
    ],
  ],
];

export const PAGE_HELP: Record<PageId | "reference", string> = {
  overview:
    "How your app is doing today, what is left to set up, and the health of your API traffic.",
  analytics:
    "Deep dives into trading, revenue, traders and execution. Every card follows the range and product picked at the top.",
  markets:
    "Choose a venue for each product, or keep Smart routing, then list the markets your users can trade.",
  users:
    "Everyone using your app. Check KYC tiers and balances, and freeze an account when needed.",
  treasury:
    "Balances held for your app on each network, money moving in and out, and moves waiting for approval.",
  policies:
    "Rules for your users: what each KYC tier can trade, leverage caps, blocked regions and withdrawal limits.",
  keys: "Publishable keys run in the browser or app. Secret and restricted keys stay on your server.",
  webhooks: "Endpoints that get a signed POST whenever something happens in your app.",
  logs: "Every API request and every change made in this console.",
  team: "Who can work on this app, and what each role is allowed to do.",
  agents:
    "AI agents your company runs on this account. Each has its own keys, a sponsor and an allowance, and anything over it waits for a person to approve.",
  reference:
    "Every endpoint, with your test key filled in. Send a request from here and it shows up in Logs.",
  mcp: "Connect Claude, Cursor or your own agent to this account. Each connection acts as one agent, within its allowance.",
  security:
    "How members sign in: your own passkeys and codes, sign-in rules, single sign-on, verified domains and sessions.",
  settings: "App details, going live, treasury approvals and app deletion.",
  copy: "Let your customers copy each other across perps, spot and prediction markets. You set the fees, who can be copied and the limits.",
  kits: "Five complete trading interfaces you can recolour and drop into your app, for six web libraries, Flutter and SwiftUI.",
};

export type KeyAccess = "none" | "read" | "write";

export interface RestrictedKey {
  id: string;
  env: DevEnv;
  name: string;
  scopes: Record<string, KeyAccess>;
  last4: string;
  by: string;
  created: number;
  used: number;
  exp: string;
  ips: string;
}

export interface WebhookEndpoint {
  id: string;
  env: DevEnv;
  url: string;
  events: string[];
  status: "enabled" | "paused" | "failing";
  /** Share of deliveries that succeeded, in percent. */
  ok: number;
  last: number;
  sec: string;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: string;
  tfa: boolean;
  last: number;
  you?: boolean;
}

export interface Approval {
  id: string;
  env: DevEnv;
  kind: string;
  dest: string;
  net: string;
  amt: number;
  by: string;
  at: number;
  /** Members who already approved. */
  apv: string[];
  agent?: string;
  sponsor?: string;
  cat?: "move" | "trade";
  limit?: string;
  done?: boolean;
}

export interface PolicyTier {
  t: number;
  req: string;
  spot: boolean;
  perps: boolean;
  wd: number;
  lev: number;
}

export interface UserPolicies {
  tiers: PolicyTier[];
  cap: number;
  caps: Record<string, number>;
  regions: [country: string, products: string][];
  cooldown: number;
  allowlist: boolean;
  review: number;
}

export function seedKeys(now: number): RestrictedKey[] {
  return (["test", "live"] as const).flatMap((env): RestrictedKey[] => [
    {
      id: env + "k1",
      env: env,
      name: "Order Router",
      scopes: { markets: "read", orders: "write", users: "read" },
      last4: env === "live" ? "8d1e" : "3a7c",
      by: "kai.trades",
      created: now - 12 * DAY_MS,
      used: now - 4 * MINUTE_MS,
      exp: "Never",
      ips: "34.120.8.0/24",
    },
    {
      id: env + "k2",
      env: env,
      name: "KYC worker",
      scopes: { users: "write", webhooks: "read" },
      last4: env === "live" ? "2b7c" : "91fd",
      by: "mira.ops",
      created: now - 30 * DAY_MS,
      used: now - 2 * HOUR_MS,
      exp: "Feb 14, 2027",
      ips: "",
    },
    {
      id: env + "k3",
      env: env,
      name: "Treasury Reporting",
      scopes: { treasury: "read", wallets: "read" },
      last4: env === "live" ? "f09a" : "6e22",
      by: "tunde.fin",
      created: now - 45 * DAY_MS,
      used: now - DAY_MS,
      exp: "Jan 8, 2027",
      ips: "10.0.0.0/16",
    },
  ]);
}

export function seedHooks(now: number): WebhookEndpoint[] {
  return (["test", "live"] as const).flatMap((env): WebhookEndpoint[] => [
    {
      id: env + "h1",
      env: env,
      url: "https://api.halomarkets.app/hooks/openfutures",
      events: [
        "order.filled",
        "order.canceled",
        "position.liquidated",
        "deposit.confirmed",
        "withdrawal.completed",
      ],
      status: "enabled",
      ok: 99.8,
      last: now - 40_000,
      sec: env === "live" ? "Qm4xT9" : "Lp2rV8",
    },
    {
      id: env + "h2",
      env: env,
      url: "https://kyc.halomarkets.app/events",
      events: ["user.kyc_approved", "user.frozen"],
      status: "enabled",
      ok: 100,
      last: now - 3 * HOUR_MS,
      sec: env === "live" ? "Zx81Ka" : "Hh3pW1",
    },
    {
      id: env + "h3",
      env: env,
      url: "https://ops.halomarkets.app/treasury-alerts",
      events: ["treasury.balance_low", "approval.requested"],
      status: "failing",
      ok: 62.5,
      last: now - 6 * MINUTE_MS,
      sec: env === "live" ? "Tr7nB5" : "Ue6mC4",
    },
  ]);
}

export function seedTeam(now: number): TeamMember[] {
  return [
    {
      id: "m1",
      name: "kai.trades",
      email: "kai@halomarkets.app",
      role: "Owner",
      tfa: true,
      last: now,
      you: true,
    },
    {
      id: "m2",
      name: "mira.ops",
      email: "mira@halomarkets.app",
      role: "Admin",
      tfa: true,
      last: now - 2 * HOUR_MS,
    },
    {
      id: "m3",
      name: "tunde.fin",
      email: "tunde@halomarkets.app",
      role: "Finance",
      tfa: true,
      last: now - DAY_MS,
    },
    {
      id: "m4",
      name: "leo.dev",
      email: "leo@halomarkets.app",
      role: "Developer",
      tfa: false,
      last: now - 20 * MINUTE_MS,
    },
    {
      id: "m5",
      name: "sana.support",
      email: "sana@halomarkets.app",
      role: "Operator",
      tfa: true,
      last: now - 3 * DAY_MS,
    },
    {
      id: "m6",
      name: "ivy.audit",
      email: "ivy@halomarkets.app",
      role: "Viewer",
      tfa: false,
      last: now - 9 * DAY_MS,
    },
  ];
}

export function seedApprovals(now: number): Approval[] {
  return [
    {
      id: "ap1",
      env: "live",
      kind: "Withdrawal",
      dest: "0x7a3f...91c2",
      net: "Arbitrum",
      amt: 48e3,
      by: "mira.ops",
      at: now - 2 * HOUR_MS,
      apv: ["mira.ops"],
    },
    {
      id: "ap2",
      env: "live",
      kind: "Fee Sweep",
      dest: "Treasury Wallet",
      net: "Base",
      amt: 31250,
      by: "kai.trades",
      at: now - 5 * HOUR_MS,
      apv: ["kai.trades"],
    },
    {
      id: "ap3",
      env: "live",
      kind: "Rebalance",
      dest: "Hyperliquid L1",
      net: "Arbitrum",
      amt: 12e4,
      by: "tunde.fin",
      at: now - 26 * HOUR_MS,
      apv: ["tunde.fin"],
    },
    {
      id: "ap4",
      env: "test",
      kind: "Withdrawal",
      dest: "0x41c0...0b9e",
      net: "Base",
      amt: 3e4,
      by: "leo.dev",
      at: now - 3 * HOUR_MS,
      apv: ["leo.dev"],
    },
    {
      id: "apg1",
      env: "live",
      kind: "Rebalance",
      dest: "Lighter",
      net: "Arbitrum",
      amt: 45e3,
      by: "Treasury Rebalancer",
      agent: "ag1",
      sponsor: "tunde.fin",
      cat: "move",
      limit: "Per Day",
      at: now - 36 * MINUTE_MS,
      apv: [],
    },
    {
      id: "apg2",
      env: "live",
      kind: "Order",
      dest: "Sell 30,000 USD BTC-PERP at 3x",
      net: "Hyperliquid",
      amt: 3e4,
      by: "BTC hedger",
      agent: "ag3",
      sponsor: "kai.trades",
      cat: "trade",
      limit: "Per Action",
      at: now - MINUTE_MS,
      apv: [],
    },
    {
      id: "apg3",
      env: "test",
      kind: "Rebalance",
      dest: "Lighter",
      net: "Arbitrum",
      amt: 12e5,
      by: "Treasury Rebalancer",
      agent: "ag1",
      sponsor: "tunde.fin",
      cat: "move",
      limit: "Per Day",
      at: now - 36 * MINUTE_MS,
      apv: [],
    },
    {
      id: "apg4",
      env: "test",
      kind: "Order",
      dest: "Sell 8,000 USD ETH-PERP at 2x",
      net: "Hyperliquid",
      amt: 8e5,
      by: "BTC hedger",
      agent: "ag3",
      sponsor: "kai.trades",
      cat: "trade",
      limit: "Per Action",
      at: now - MINUTE_MS,
      apv: [],
    },
  ];
}

export const DEFAULT_POLICIES: UserPolicies = {
  tiers: [
    { t: 0, req: "Email", spot: false, perps: false, wd: 0, lev: 1 },
    { t: 1, req: "Government ID", spot: true, perps: false, wd: 2e3, lev: 1 },
    { t: 2, req: "ID and proof of address", spot: true, perps: true, wd: 25e3, lev: 20 },
    { t: 3, req: "Enhanced Due Diligence", spot: true, perps: true, wd: 25e4, lev: 50 },
  ],
  cap: 50,
  caps: { Crypto: 50, Stocks: 10, Indices: 20, Commodities: 20, Forex: 25 },
  regions: [
    ["United States", "Perps"],
    ["Cuba", "All Products"],
    ["Iran", "All Products"],
    ["North Korea", "All Products"],
    ["Syria", "All Products"],
  ],
  cooldown: 24,
  allowlist: true,
  review: 1e4,
};

export const USER_HANDLES = [
  "ada",
  "tunde",
  "mira",
  "leo",
  "sana",
  "kofi",
  "ivy",
  "nate",
  "zara",
  "omar",
  "lena",
  "yuki",
  "ravi",
  "eli",
  "noor",
  "theo",
  "maya",
  "femi",
  "jon",
  "aisha",
  "chidi",
  "pia",
  "rex",
  "uma",
];

export const USER_COUNTRIES: [code: string, name: string][] = [
  ["NG", "Nigeria"],
  ["GB", "United Kingdom"],
  ["PT", "Portugal"],
  ["TH", "Thailand"],
  ["DE", "Germany"],
  ["BR", "Brazil"],
  ["AE", "United Arab Emirates"],
  ["SG", "Singapore"],
  ["KE", "Kenya"],
  ["FR", "France"],
  ["MX", "Mexico"],
  ["JP", "Japan"],
];

/** Treasury balance held on each network in the live environment, in USD. */
export const TREASURY_NETWORKS: [network: string, balance: number][] = [
  ["Arbitrum", 184e4],
  ["Hyperliquid L1", 125e4],
  ["Base", 92e4],
  ["Solana", 61e4],
  ["Ethereum", 38e4],
];
