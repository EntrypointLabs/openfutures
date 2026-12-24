import { DAY_MS, hashString, seededRandom } from "@openfutures/core";
import {
  HOUR_MS,
  TREASURY_NETWORKS,
  USER_COUNTRIES,
  USER_HANDLES,
  type DevEnv,
} from "@/data/developers";

export interface AppUser {
  id: string;
  handle: string;
  cc: string;
  country: string;
  /** KYC tier, 0 to 3. */
  tier: number;
  bal: number;
  vol: number;
  st: "active" | "review" | "frozen";
  joined: number;
  last: number;
}

export interface TreasuryTx {
  id: string;
  kind: string;
  amt: number;
  net: string;
  st: string;
  at: number;
  env?: DevEnv;
}

/** The app's end users: a fixed, seeded population per environment. */
export function seedUsers(env: DevEnv, now: number): AppUser[] {
  const isLive = env === "live";
  const rng = seededRandom(hashString("dvu" + env));
  const users: AppUser[] = [];
  const count = isLive ? 46 : 18;
  for (let index = 0; index < count; index++) {
    const name = USER_HANDLES[Math.floor(rng() * USER_HANDLES.length)];
    const country = USER_COUNTRIES[Math.floor(rng() * USER_COUNTRIES.length)];
    const tierRoll = rng();
    const tier = tierRoll < 0.1 ? 0 : tierRoll < 0.32 ? 1 : tierRoll < 0.86 ? 2 : 3;
    const bal = tier === 0 ? 0 : Math.pow(rng(), 2.4) * (isLive ? 14e4 : 8e3);
    const vol = bal * (1.5 + rng() * 28);
    const st = isLive && index === 3 ? "frozen" : rng() < 0.07 ? "review" : "active";
    const handle = name + "." + (10 + Math.floor(rng() * 89));
    users.push({
      id:
        "usr_" +
        hashString(handle + index + env)
          .toString(36)
          .slice(0, 6),
      handle,
      cc: country[0],
      country: country[1],
      tier,
      bal,
      vol,
      st,
      joined: now - Math.floor(rng() * 220) * DAY_MS - Math.floor(rng() * 20) * HOUR_MS,
      last: now - Math.floor(Math.pow(rng(), 3) * 14 * DAY_MS),
    });
  }
  return users;
}

const TX_KINDS: [kind: string, weight: number][] = [
  ["Deposit", 0.5],
  ["Withdrawal", 0.3],
  ["Fee Sweep", 0.12],
  ["Rebalance", 0.08],
];

/** Recent treasury movements; test-environment amounts are a hundredth of live ones. */
export function seedTreasuryTx(env: DevEnv, now: number): TreasuryTx[] {
  const scale = env === "live" ? 1 : 0.01;
  const rng = seededRandom(hashString("dvtx" + env));
  const rows: TreasuryTx[] = [];
  for (let index = 0; index < 14; index++) {
    const roll = rng();
    let cumulative = 0;
    let kind = TX_KINDS[0][0];
    for (const [name, weight] of TX_KINDS) {
      cumulative += weight;
      if (roll <= cumulative) {
        kind = name;
        break;
      }
    }
    rows.push({
      id: "tx" + index,
      kind,
      amt:
        (kind === "Rebalance" ? 6e4 : kind === "Fee Sweep" ? 18e3 : 9e3) *
        (0.3 + rng() * 2.2) *
        scale,
      net: TREASURY_NETWORKS[Math.floor(rng() * TREASURY_NETWORKS.length)][0],
      st: index === 1 ? "Pending" : "Completed",
      at: now - (index * 2.7 + rng() * 2) * HOUR_MS,
    });
  }
  return rows;
}
