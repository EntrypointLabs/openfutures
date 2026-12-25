import { LOGOS } from "@/assets/logos";
import { MINUTE_MS, TREASURY_NETWORKS, type Approval, type DevEnv } from "@/data/developers";
import { faceAvatar } from "@/lib/faceAvatar";
import type { DevContext } from "@/terminal/developers/context";
import { formatDayTime, formatInt, formatMoney } from "@/terminal/developers/format";
import type { TreasuryTx } from "@/terminal/developers/seeds";

interface TreasuryState {
  /** Amount from which a treasury move needs a second approver; set on the Settings page. */
  dvThr?: number | null;
}

/** A movement made in this session, kept per environment. */
type StoredTx = TreasuryTx & { env: DevEnv };

const DESTINATIONS: [id: string, label: string, address: string][] = [
  ["cold", "Treasury Cold Wallet", "0x9f12...7e40"],
  ["ops", "Ops Wallet", "0x41c0...0b9e"],
];

function prependTx(stored: StoredTx[], tx: StoredTx): StoredTx[] {
  return [tx, ...stored];
}

/** Balances per network, movements, approvals and the withdrawal sheet. */
export function buildTreasuryPage(ctx: DevContext) {
  const { env, me, moneyScale } = ctx;
  const state = ctx.stateOf<TreasuryState>();
  const approvalThreshold = state.dvThr == null ? 25e3 : state.dvThr;
  const storedApprovals = () => ctx.latest().dvAppr || ctx.seeds.approvals;
  const storedTx = () => (ctx.latest().dvTx || []) as StoredTx[];
  const pendingMoves = ctx.approvals.filter((approval) => approval.cat !== "trade");
  const transactions = ctx.treasuryTx as TreasuryTx[];

  const totalHeld = TREASURY_NETWORKS.reduce((sum, network) => sum + network[1], 0) * moneyScale;
  const networkRows = TREASURY_NETWORKS.map(([name, liveBalance]) => {
    const balance = liveBalance * moneyScale;
    const sinceLastMove = ((name.length * 37) % 90) * MINUTE_MS;
    const share = ((balance / totalHeld) * 100).toFixed(1);
    return {
      net: name,
      asset: "USDC",
      logo: LOGOS.usdc,
      bal: formatMoney(balance),
      balance,
      sinceLastMove,
      share,
      w: share,
      last: ctx.ago(ctx.minuteNow - sinceLastMove),
    };
  });
  type NetworkRow = (typeof networkRows)[number];
  const networks = ctx.sortValues<NetworkRow>("net", networkRows, [
    ["Network", "net", (row) => row.net],
    ["Balance (USD)", "bal", (row) => row.balance, -1],
    ["Share (%)", "share", (row) => row.balance, -1],
    ["Last Movement", "last", (row) => -row.sinceLastMove, -1],
  ]);

  const activity = ctx.sortCells(
    "tx",
    transactions
      .slice(0, 10)
      .map((tx) => ({
        kind: tx.kind,
        amt: formatMoney(tx.amt),
        net: tx.net,
        st: tx.st,
        stCls: "dv-st " + (tx.st === "Pending" ? "review" : "active"),
        when: formatDayTime(tx.at),
        sign: tx.kind === "Deposit" ? "in" : "out",
      })),
    [
      ["Type", "kind"],
      ["Amount (USD)", "amt", -1],
      ["Network", "net"],
      ["Status", "st"],
      ["Time", "when", -1],
    ],
  );

  const appr = pendingMoves.map((approval) => {
    const sponsorsAgent = !!approval.agent && approval.sponsor === me;
    const isOwnRequest = approval.by === me || sponsorsAgent;
    const alreadyApproved = approval.apv.indexOf(me) > -1;
    const amount = formatMoney(approval.amt * moneyScale);
    return {
      kind: approval.kind,
      dest: approval.dest,
      net: approval.net,
      amt: amount,
      by: approval.by,
      av: faceAvatar(approval.by),
      person: !approval.agent,
      byLine: approval.agent ? "Agent, " + ctx.ago(approval.at) : ctx.ago(approval.at),
      prog: approval.apv.length + (approval.agent ? " of 1" : " of 2"),
      canApprove: !isOwnRequest && !alreadyApproved,
      cantApprove: isOwnRequest || alreadyApproved,
      why: sponsorsAgent
        ? "You sponsor this agent. Someone else on your team has to approve its requests."
        : isOwnRequest
          ? "You requested this. Another approver has to sign."
          : "You already approved this.",
      approve: () =>
        ctx.update(
          {
            dvAppr: storedApprovals().map((candidate) =>
              candidate.id === approval.id
                ? { ...candidate, apv: candidate.apv.concat([me]), done: true }
                : candidate,
            ),
            dvTx: prependTx(storedTx(), {
              id: "tx" + Date.now(),
              env,
              kind: approval.kind,
              amt: approval.amt * moneyScale,
              net: approval.net,
              st: "Completed",
              at: Date.now(),
            }),
          },
          "Approved " + approval.kind.toLowerCase(),
          amount + " USD to " + approval.dest,
          "Approved. " + amount + " USD is on its way to " + approval.dest + ".",
        ),
      reject: () =>
        ctx.update(
          {
            dvAppr: storedApprovals().map((candidate) =>
              candidate.id === approval.id ? { ...candidate, done: true } : candidate,
            ),
          },
          "Rejected " + approval.kind.toLowerCase(),
          amount + " USD to " + approval.dest,
          "Rejected. Nothing moved.",
        ),
    };
  });

  const tr = {
    kpis: [
      {
        label: "Total Held (USD)",
        value: formatInt(totalHeld),
        help: "USDC held for your app across every network.",
      },
      {
        label: "User Balances (USD)",
        value: formatInt(totalHeld * 0.78),
        help: "The part of the total that belongs to your users.",
      },
      {
        label: "Fees Earned, 30d (USD)",
        value: formatInt(412880 * moneyScale),
        help: "Your fee share over the last 30 days.",
      },
      {
        label: "Pending Moves (USD)",
        value: formatInt(pendingMoves.reduce((sum, move) => sum + move.amt * moneyScale, 0)),
        help: "Moves waiting for a second approver.",
      },
    ],
    nets: networks.rows,
    netHeads: networks.heads,
    thrHelp:
      "Moves of " +
      formatInt(approvalThreshold) +
      " USD or more need a second approver. Change this in Settings.",
    appr,
    hasAppr: appr.length > 0,
    noAppr: appr.length === 0,
    tx: activity,
    txHeads: ctx.tableHeads.tx,
    request: ctx.openSheet("withdraw", { amt: "", net: "Arbitrum", dest: "cold" }),
  };

  return {
    tr,
    wd:
      ctx.state.dvSheet === "withdraw"
        ? buildWithdrawForm(ctx, totalHeld, approvalThreshold, storedApprovals, storedTx)
        : null,
  };
}

function buildWithdrawForm(
  ctx: DevContext,
  totalHeld: number,
  approvalThreshold: number,
  storedApprovals: () => Approval[],
  storedTx: () => StoredTx[],
) {
  const { env, me, form, moneyScale } = ctx;
  const amount = parseFloat(ctx.formText("amt").replace(/,/g, "")) || 0;
  const needsApproval = amount >= approvalThreshold;
  const exceedsTreasury = amount > totalHeld;
  const invalid = !(amount > 0) || exceedsTreasury;
  const network = ctx.formText("net");
  return {
    amt: ctx.formText("amt"),
    onAmt: ctx.bindField("amt"),
    need: needsApproval && amount > 0,
    err: exceedsTreasury ? "That is more than the treasury holds." : "",
    hasErr: exceedsTreasury,
    nets: TREASURY_NETWORKS.map(([name]) => {
      const selected = form.net === name;
      return {
        label: name,
        cls: selected ? "is-on" : "",
        pressed: selected ? ("true" as const) : ("false" as const),
        pick: ctx.setField("net", name),
      };
    }),
    dests: DESTINATIONS.map(([id, label, address]) => {
      const selected = form.dest === id;
      return {
        label,
        addr: address,
        cls: "dv-opt" + (selected ? " is-on" : ""),
        pressed: selected ? ("true" as const) : ("false" as const),
        pick: ctx.setField("dest", id),
      };
    }),
    ctaDis: invalid,
    cta: needsApproval ? "Request Approval" : "Send Now",
    submit: () => {
      if (invalid) {
        return;
      }
      const destination = (DESTINATIONS.find(([id]) => id === form.dest) || DESTINATIONS[0])[1];
      const target = formatMoney(amount) + " USD to " + destination;
      if (needsApproval) {
        const approval: Approval = {
          id: "ap" + Date.now(),
          env,
          kind: "Withdrawal",
          dest: destination,
          net: network,
          amt: amount / moneyScale,
          by: me,
          at: Date.now(),
          apv: [me],
        };
        ctx.update(
          { dvAppr: [approval, ...storedApprovals()], dvSheet: null, dvF: null },
          "Requested Withdrawal",
          target,
          "Requested. A second approver has to sign before it moves.",
        );
        return;
      }
      ctx.update(
        {
          dvTx: prependTx(storedTx(), {
            id: "tx" + Date.now(),
            env,
            kind: "Withdrawal",
            amt: amount,
            net: network,
            st: "Pending",
            at: Date.now(),
          }),
          dvSheet: null,
          dvF: null,
        },
        "Sent Withdrawal",
        target,
        formatMoney(amount) + " USD is on its way to " + destination + ".",
      );
    },
  };
}
