import type { ChangeEvent } from "react";
import { hashString, seededRandom } from "@openfutures/core";
import { HOUR_MS } from "@/data/developers";
import { countryFlag } from "@/data/developersFlags";
import { faceAvatar } from "@/lib/faceAvatar";
import type { DevContext } from "@/terminal/developers/context";
import { formatDay, formatInt, formatMoney } from "@/terminal/developers/format";
import type { AppUser } from "@/terminal/developers/seeds";

type UserFilter = "all" | "review" | "frozen";

interface UsersState {
  dvUQ?: string;
  dvUF?: UserFilter;
}

const STATUS_LABELS: Record<AppUser["st"], string> = {
  active: "Active",
  review: "In Review",
  frozen: "Frozen",
};

const TIER_NOTES = [
  "Can browse markets only.",
  "Can buy and sell Spot.",
  "Can trade Spot and Perps, and withdraw.",
  "Higher limits after enhanced checks.",
];

const ACTIVITY_KINDS = ["Deposit", "Bought ETH/USDC", "Opened BTC-PERP long", "Withdrawal"];

/** The app's end users, their KYC tiers and balances, and the user sheet. */
export function buildUsersPage(ctx: DevContext) {
  const { users, isLive } = ctx;
  const state = ctx.stateOf<UsersState>();
  const filter: UserFilter = state.dvUF || "all";
  const query = (state.dvUQ || "").trim().toLowerCase();
  const firstPage = () => ({ ...(ctx.latest().dvPg || {}), users: 0 });
  const countWithStatus = (status: AppUser["st"]) =>
    users.filter((user) => user.st === status).length;

  const matching = users
    .filter(
      (user) =>
        (filter === "all" || user.st === filter) &&
        (!query ||
          (user.handle + " " + user.id + " " + user.country).toLowerCase().indexOf(query) > -1),
    )
    .sort((userA, userB) => userB.bal - userA.bal)
    .map((user) => ({
      id: user.id,
      handle: user.handle,
      av: faceAvatar(user.handle),
      country: user.country,
      flag: countryFlag(user.country),
      tierLevel: user.tier,
      balance: user.bal,
      volume: user.vol,
      joinedAt: user.joined,
      tier: "Tier " + user.tier,
      tierCls: "dv-chip t" + user.tier,
      bal: formatMoney(user.bal),
      vol: formatInt(user.vol),
      st: STATUS_LABELS[user.st],
      stCls: "dv-st " + user.st,
      joined: formatDay(user.joined),
      open: () => ctx.setState({ dvSheet: "user", dvF: { uid: user.id } }),
    }));
  type UserRow = (typeof matching)[number];

  const table = ctx.sortValues<UserRow>("users", matching, [
    ["User", "handle", (row) => row.handle],
    ["Country", "country", (row) => row.country],
    ["KYC Tier", "tier", (row) => row.tierLevel, -1],
    ["Balance (USD)", "bal", (row) => row.balance, -1],
    ["Volume, 30d (USD)", "vol", (row) => row.volume, -1],
    ["Status", "st", (row) => row.st],
    ["Joined", "joined", (row) => row.joinedAt, -1],
  ]);
  const pager = ctx.paginate("users", table.rows, 12);

  const filters: [id: UserFilter, label: string, count: number][] = [
    ["all", "All", users.length],
    ["review", "In Review", countWithStatus("review")],
    ["frozen", "Frozen", countWithStatus("frozen")],
  ];

  const us = {
    rows: pager.rows,
    pager,
    heads: table.heads,
    none: matching.length === 0,
    q: state.dvUQ || "",
    onQ: (event: ChangeEvent<HTMLInputElement>) =>
      ctx.setState({ dvUQ: event.target.value, dvPg: firstPage() }),
    kpis: [
      {
        label: "Users",
        value: formatInt(isLive ? 3920 : users.length),
        help: "Everyone who has created an account in your app.",
      },
      {
        label: "Verified",
        value: formatInt(isLive ? 3104 : users.filter((user) => user.tier >= 1).length),
        help: "Users at KYC Tier 1 or higher.",
      },
      {
        label: "Balances (USD)",
        value: formatInt(users.reduce((sum, user) => sum + user.bal, 0) * (isLive ? 18 : 1)),
        help: "USDC your users hold in the app, across Spot and Perps.",
      },
      {
        label: "Needs Attention",
        value: String(countWithStatus("review") + countWithStatus("frozen")),
        help: "Accounts in KYC review or frozen.",
      },
    ],
    filters: filters.map(([id, label, count]) => {
      const selected = filter === id;
      return {
        label,
        count: String(count),
        cls: selected ? "is-on" : "",
        pressed: selected ? ("true" as const) : ("false" as const),
        pick: () => ctx.setState({ dvUF: id, dvPg: firstPage() }),
      };
    }),
  };

  const shown =
    state.dvSheet === "user" ? users.find((user) => user.id === ctx.form.uid) || null : null;
  return { us, uSheet: shown ? buildUserSheet(ctx, shown) : null };
}

function buildUserSheet(ctx: DevContext, user: AppUser) {
  const { state } = ctx;
  const frozen = user.st === "frozen";
  const rng = seededRandom(hashString(user.id + "act"));
  const facts: [label: string, value: string, flag?: string][] = [
    ["Country", user.country, countryFlag(user.country)],
    ["Joined", formatDay(user.joined)],
    ["Last Active", ctx.ago(user.last)],
    ["Balance (USD)", formatMoney(user.bal)],
    ["Volume, 30d (USD)", formatInt(user.vol)],
    ["Open Positions", String(user.tier >= 2 ? Math.floor(rng() * 4) : 0)],
  ];
  return {
    handle: user.handle,
    id: user.id,
    av: faceAvatar(user.handle),
    st: STATUS_LABELS[user.st],
    stCls: "dv-st " + user.st,
    copyId: ctx.copy(user.id, "User ID Copied"),
    facts: facts.map(([label, value, flag]) => ({
      k: label,
      v: value,
      flag: flag || "",
      hasFlag: !!flag,
    })),
    tiers: [0, 1, 2, 3].map((tier) => {
      const selected = user.tier === tier;
      return {
        label: "Tier " + tier,
        cls: selected ? "is-on" : "",
        pressed: selected ? ("true" as const) : ("false" as const),
        pick: () => {
          if (selected) {
            return;
          }
          ctx.update(
            { dvTier: { ...(state.dvTier || {}), [user.id]: tier } },
            "Changed KYC Tier",
            user.handle + " to Tier " + tier,
            user.handle + " is now Tier " + tier + ".",
          );
        },
      };
    }),
    tierNote: TIER_NOTES[user.tier],
    freezeLbl: frozen ? "Unfreeze Account" : "Freeze Account",
    freezeCls: frozen ? "btn" : "btn dv-danger",
    freeze: () =>
      ctx.update(
        { dvFrozen: { ...(state.dvFrozen || {}), [user.id]: !frozen } },
        frozen ? "Unfroze Account" : "Froze Account",
        user.handle,
        frozen
          ? user.handle + " can trade and withdraw again."
          : user.handle + " is frozen. Orders and withdrawals are blocked.",
      ),
    acts: [0, 1, 2, 3].map((index) => ({
      what: ACTIVITY_KINDS[Math.floor(rng() * 4)],
      amt: formatMoney(50 + rng() * 2400),
      when: ctx.ago(user.last - index * (3 + rng() * 30) * HOUR_MS),
    })),
  };
}
