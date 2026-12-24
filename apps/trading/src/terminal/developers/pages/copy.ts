import type { ChangeEvent } from "react";
import { formatCompact } from "@openfutures/core";
import type { DevContext } from "@/terminal/developers/context";

type CopySettings = Record<string, number | boolean | string>;
type TraderStatus = "listed" | "paused" | "review";

interface CopyState {
  /** Saved copy-trading settings, as a partial override of the defaults. */
  dvCp?: CopySettings;
  /** Unsaved edits of the section being edited. */
  dvCpD?: CopySettings | null;
  /** Id of the settings section being edited. */
  dvCpEdit?: string | null;
  /** Listing status per customer id, where it was changed by hand. */
  dvCpLead?: Record<string, TraderStatus>;
}

const DEFAULT_SETTINGS: CopySettings = {
  on: true,
  perf: 20,
  leadShare: 70,
  sub: 0,
  mgmt: 0,
  settle: "monthly",
  leaderSets: true,
  perfMax: 30,
  tier: "2",
  age: 30,
  equity: 1e3,
  vol: 5e4,
  dd: 35,
  approve: "manual",
  pPerps: true,
  pSpot: true,
  pPred: false,
  mProp: true,
  mRatio: true,
  mFixed: false,
  minCopy: 50,
  maxAlloc: 25,
  maxLeaders: 5,
  maxLev: 10,
  slip: 30,
  stop: 40,
  cap: 5e5,
};

type SettingRow =
  | [key: string, label: string, help: string, kind: "num" | "sw"]
  | [key: string, label: string, help: string, kind: "dd", choices: [value: string, label: string][]];

const SECTIONS: [id: string, title: string, help: string, rows: SettingRow[]][] = [
  [
    "fees",
    "Fees",
    "You decide what copying costs and who earns it. Fees are worked out per copier and move from their account to the trader and to your treasury.",
    [
      [
        "perf",
        "Performance Fee (%)",
        "A share of a copier’s profit, charged only above their previous peak.",
        "num",
      ],
      ["leadShare", "Trader Share of the Fee (%)", "The rest stays with you.", "num"],
      [
        "sub",
        "Subscription (USD per month)",
        "A flat price to follow one trader. 0 turns it off.",
        "num",
      ],
      [
        "mgmt",
        "Management Fee (% per year)",
        "Charged on the amount copying, whatever the result. 0 turns it off.",
        "num",
      ],
      [
        "settle",
        "Settlement",
        "When fees move.",
        "dd",
        [
          ["weekly", "Weekly"],
          ["monthly", "Monthly"],
          ["close", "When a Copy Ends"],
        ],
      ],
      [
        "leaderSets",
        "Traders Set Their Own Fee",
        "Each trader picks a performance fee up to your maximum.",
        "sw",
      ],
      [
        "perfMax",
        "Maximum a Trader Can Set (%)",
        "Applies when traders set their own fee.",
        "num",
      ],
    ],
  ],
  [
    "lead",
    "Who Can Be Copied",
    "A customer has to pass every line here before others can copy them. You can still pause anyone by hand.",
    [
      [
        "tier",
        "Minimum KYC Tier",
        "Set in Policies.",
        "dd",
        [
          ["1", "Tier 1"],
          ["2", "Tier 2"],
          ["3", "Tier 3"],
        ],
      ],
      ["age", "Account Age (days)", "How long they have traded with you.", "num"],
      ["equity", "Minimum Equity (USD)", "Their own money in the account.", "num"],
      ["vol", "30d volume (USD)", "Enough history to judge.", "num"],
      [
        "dd",
        "Pause Above Drawdown (%)",
        "A trader who falls this far from their peak is paused until you review them.",
        "num",
      ],
      [
        "approve",
        "New Traders",
        "Whether someone who qualifies is listed straight away.",
        "dd",
        [
          ["auto", "Listed Automatically"],
          ["manual", "Wait for Review"],
        ],
      ],
    ],
  ],
  [
    "guard",
    "Copier Protection",
    "Limits on every copy. A copier can set tighter limits for themselves, never looser.",
    [
      ["pPerps", "Copy Perps", "Leverage is capped below.", "sw"],
      ["pSpot", "Copy Spot", "Buys and sells of the same asset.", "sw"],
      [
        "pPred",
        "Copy Prediction Markets",
        "The copier buys the same side of the same question.",
        "sw",
      ],
      [
        "mProp",
        "Mode: share of equity",
        "A trader risking 5% of their account risks 5% of the amount copying.",
        "sw",
      ],
      [
        "mRatio",
        "Mode: fixed ratio",
        "Every order is copied at a set multiple of the trader’s size.",
        "sw",
      ],
      ["mFixed", "Mode: fixed amount", "Every order is copied at the same USD size.", "sw"],
      [
        "minCopy",
        "Minimum to Start (USD)",
        "The smallest amount a customer can put behind a trader.",
        "num",
      ],
      [
        "maxAlloc",
        "Most Behind One Trader (% of equity)",
        "Keeps a customer from putting everything on one person.",
        "num",
      ],
      ["maxLeaders", "Traders One Customer Can Copy", "At the same time.", "num"],
      ["maxLev", "Highest Leverage Copied (x)", "Orders above this are scaled down to it.", "num"],
      [
        "slip",
        "Skip Above Slippage (bps)",
        "If the copier would fill this much worse than the trader, the order is skipped and they are told why.",
        "num",
      ],
      [
        "stop",
        "Stop Copying at Loss (%)",
        "A copy ends itself when it has lost this much of the amount behind it.",
        "num",
      ],
      [
        "cap",
        "Most That Can Copy One Trader (USD)",
        "New copiers wait once a trader is full.",
        "num",
      ],
    ],
  ],
];

const TRADERS: [
  alias: string,
  customerId: string,
  products: string,
  copiers: number,
  copyingUsd: number,
  return30d: number,
  drawdown: number,
  feesUsd: number,
  status: TraderStatus,
][] = [
  ["northwind", "cus_8fK2pQ", "Perps", 318, 842300, 42.8, 6.2, 18420, "listed"],
  ["ayo.fx", "cus_Zr41mN", "Spot", 451, 611900, 27.9, 4.1, 9640, "listed"],
  ["delta.nine", "cus_c7Wd0a", "Perps, Spot", 204, 498200, 31.4, 9.8, 12110, "listed"],
  ["quietcarry", "cus_Lm3x9T", "Spot", 388, 402700, 12.8, 2.2, 3980, "listed"],
  ["lumen", "cus_Qe82hB", "Predictions", 127, 96400, 19.6, 3.4, 1420, "listed"],
  ["saito", "cus_1yVb6K", "Perps", 96, 188300, 16.2, 7.7, 2260, "listed"],
  ["halcyon", "cus_Tn55uE", "Perps", 61, 74900, -4.6, 22.4, 310, "paused"],
  ["m.okafor", "cus_d0Pz7R", "Spot, Predictions", 0, 0, 9.1, 5, 0, "review"],
  ["kestrel", "cus_Hs29wC", "Perps", 0, 0, 14.7, 11.3, 0, "review"],
  ["brightside", "cus_a4Jq8M", "Spot", 44, 51200, 6.3, 3.9, 480, "listed"],
];

const STATUS_LABEL: Record<TraderStatus, string> = {
  listed: "Listed",
  paused: "Paused",
  review: "In Review",
};

const STEPS = [
  {
    n: "01",
    t: "A trader’s order fills",
    d: "On perps, spot or a prediction market. Nothing is copied before the fill is real.",
  },
  {
    n: "02",
    t: "Each Copy Is Sized",
    d: "From the copier’s mode and amount, then checked against your limits and theirs. Anything over a limit is skipped with a reason.",
  },
  {
    n: "03",
    t: "The copier’s own order",
    d: "Placed from the copier’s own wallet with a key that can trade and cannot withdraw. Money never pools with the trader.",
  },
  {
    n: "04",
    t: "Fees Accrue",
    d: "Profit is measured against each copier’s previous peak, and fees move on the schedule you set.",
  },
];

const API_ROUTES = [
  {
    m: "POST",
    p: "/v1/copy/traders",
    d: "List a customer as a trader others can copy, under a public name you choose.",
  },
  {
    m: "GET",
    p: "/v1/copy/traders",
    d: "Ranked traders with return, drawdown, win rate and copiers.",
  },
  {
    m: "POST",
    p: "/v1/copy/follows",
    d: "Start copying. Takes the mode, the amount and the copier’s own limits.",
  },
  { m: "PATCH", p: "/v1/copy/follows/{id}", d: "Change the amount or limits, or pause." },
  {
    m: "DELETE",
    p: "/v1/copy/follows/{id}",
    d: "Stop copying, keeping or closing the open positions.",
  },
  {
    m: "GET",
    p: "/v1/copy/follows/{id}/orders",
    d: "Every copied order, with its fill and slippage against the trader.",
  },
  {
    m: "WebSocket",
    p: "copy.orders",
    d: "Copied and skipped orders for one customer as they happen.",
  },
  {
    m: "Webhook",
    p: "copy.follow.started, copy.order.filled, copy.order.skipped, copy.follow.stopped, copy.fees.settled",
    d: "Signed events to your endpoints.",
  },
];

const withCommas = (value: number | boolean | string) => Number(value).toLocaleString("en-US");

function parseAmount(text: string): number {
  const amount = parseFloat(String(text).replace(/[^0-9.]/g, ""));
  return isFinite(amount) ? amount : 0;
}

/** Copy trading: fees, who can be copied and the limits. */
export function buildCopyPage(ctx: DevContext) {
  const state = ctx.stateOf<CopyState>();
  const latest = () => ctx.latestOf<CopyState>();

  const saved: CopySettings = { ...DEFAULT_SETTINGS, ...(state.dvCp || {}) };
  const shown = state.dvCpD || saved;
  const editing = (ctx.page === "copy" && state.dvCpEdit) || null;
  const edited = !!state.dvCpD && JSON.stringify(state.dvCpD) !== JSON.stringify(saved);

  const editDraft = (change: (draft: CopySettings) => void) => {
    const draft = { ...(latest().dvCpD || saved) };
    change(draft);
    ctx.setState({ dvCpD: draft });
  };

  const statusOverrides = state.dvCpLead || {};
  const statusOf = (trader: (typeof TRADERS)[number]) => statusOverrides[trader[1]] || trader[8];
  const setStatus =
    (customerId: string, status: TraderStatus, action: string, toast: string) => () =>
      ctx.update(
        { dvCpLead: { ...(latest().dvCpLead || {}), [customerId]: status } },
        action,
        customerId,
        toast,
      );

  const traderRows = TRADERS.map((trader) => {
    const [alias, customerId, products, copiers, copyingUsd, return30d, drawdown, feesUsd] = trader;
    const status = statusOf(trader);
    const inReview = status === "review";
    return {
      alias,
      cid: customerId,
      products,
      copiers: withCommas(copiers),
      aum: withCommas(copyingUsd),
      ret: (return30d > 0 ? "+" : "") + return30d.toFixed(1),
      dd: drawdown.toFixed(1),
      fees: withCommas(feesUsd),
      status: STATUS_LABEL[status],
      stCls: status === "listed" ? "" : "dv-muted",
      actLbl: inReview ? "Approve" : status === "paused" ? "Resume" : "Pause",
      actCls: "btn sm" + (inReview ? " btn-primary" : ""),
      act: inReview
        ? setStatus(customerId, "listed", "copy.trader_approved", alias + " is listed.")
        : status === "paused"
          ? setStatus(customerId, "listed", "copy.trader_resumed", alias + " is listed again.")
          : setStatus(
              customerId,
              "paused",
              "copy.trader_paused",
              alias + " is paused. Copiers keep their positions.",
            ),
    };
  });
  const sortedTraders = ctx.sortCells("cpl", traderRows, [
    ["Trader", "alias"],
    ["Copiers", "copiers", -1],
    ["Copying (USD)", "aum", -1],
    ["Return, 30d (%)", "ret", -1],
    ["Drawdown (%)", "dd", -1],
    ["Fees (USD)", "fees", -1],
    ["Status", "status"],
    ["", ""],
  ]);

  const listed = TRADERS.filter((trader) => statusOf(trader) === "listed");
  const copierCount = listed.reduce((sum, trader) => sum + trader[3], 0);
  const copyingUsd = listed.reduce((sum, trader) => sum + trader[4], 0);
  const waiting = TRADERS.filter((trader) => statusOf(trader) === "review").length;

  const settingRow = (isEditing: boolean) => (row: SettingRow) => {
    const [key, label, help, kind] = row;
    const value = shown[key];
    const choices = row[3] === "dd" ? row[4] : [];
    const text =
      kind === "sw"
        ? value
          ? "On"
          : "Off"
        : kind === "dd"
          ? (choices.find((choice) => choice[0] === value) || choices[0])[1]
          : withCommas(value);
    return {
      label,
      help,
      txt: text,
      view: !isEditing,
      edNum: isEditing && kind === "num",
      edSw: isEditing && kind === "sw",
      edDd: isEditing && kind === "dd",
      val: String(value),
      sw: ctx.switchState(!!value),
      onNum: (event: ChangeEvent<HTMLInputElement>) => {
        const typed = event.target.value;
        editDraft((draft) => {
          draft[key] = parseAmount(typed);
        });
      },
      toggle: () =>
        editDraft((draft) => {
          draft[key] = !draft[key];
        }),
      dd:
        kind === "dd"
          ? ctx.dropdown(
              "cp_" + key,
              label,
              choices.map(([choiceValue, choiceLabel]) => ({ v: choiceValue, label: choiceLabel })),
              String(value),
              (picked) =>
                editDraft((draft) => {
                  draft[key] = picked;
                }),
            )
          : null,
    };
  };

  const cp = {
    off: !saved.on,
    canOff: ctx.page === "copy" && !!saved.on,
    turnOn: () =>
      ctx.update(
        { dvCp: { ...saved, on: true } },
        "copy.enabled",
        ctx.appName,
        "Copy trading is on.",
      ),
    turnOff: () =>
      ctx.update(
        { dvCp: { ...saved, on: false }, dvCpD: null, dvCpEdit: null },
        "copy.disabled",
        ctx.appName,
        "Copy trading is off. Open positions stay open.",
      ),
    kpis: [
      {
        label: "Traders",
        help: "Customers other customers can copy right now.",
        value: String(listed.length),
        sub: waiting ? waiting + " waiting for review" : "None Waiting for Review",
      },
      {
        label: "Copiers",
        help: "Customers copying at least one trader.",
        value: withCommas(copierCount),
        sub: "+86 in 7 days",
      },
      {
        label: "Copying (USD)",
        help: "Money customers have put behind traders. It stays in each copier’s own account.",
        value: formatCompact(copyingUsd),
        sub: "Across " + listed.length + " traders",
      },
      {
        label: "Copied Volume, 30d (USD)",
        help: "Notional of orders placed for copiers. Counts toward your volume like any other order.",
        value: "48.60M",
        sub: "99.2% copied, 0.8% skipped",
      },
    ],
    pager: ctx.paginate("cpl", sortedTraders, 8),
    secs: SECTIONS.map(([id, title, help, rows]) => {
      const isEditing = editing === id;
      return {
        title,
        help,
        cls: "dv-card cp-sec" + (isEditing ? " is-editing" : ""),
        view: !isEditing,
        on: isEditing,
        dis: !!editing && !isEditing,
        edit: () => ctx.setState({ dvCpEdit: id, dvCpD: null, ddOpen: null }),
        rows: rows.map(settingRow(isEditing)),
      };
    }),
    cancel: () => ctx.setState({ dvCpEdit: null, dvCpD: null, ddOpen: null }),
    saveDis: !edited,
    save: () =>
      ctx.update(
        { dvCp: latest().dvCpD || saved, dvCpD: null, dvCpEdit: null, ddOpen: null },
        "copy.settings_updated",
        ctx.appName,
        "Saved. New orders follow these rules.",
      ),
    steps: STEPS,
    api: API_ROUTES,
  };

  return { cp };
}
