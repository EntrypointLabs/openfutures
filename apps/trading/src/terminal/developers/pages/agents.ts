import type { ChangeEvent } from "react";
import { DAY_MS, hashString } from "@openfutures/core";
import { HOUR_MS, MINUTE_MS, type Approval } from "@/data/developers";
import {
  agentDirectory,
  type Agent,
  type AgentAccess,
  type AgentActivity,
  type AgentAllowance,
  type AgentDirectory,
  type AgentKey,
  type AgentSection,
  type AgentStatus,
} from "@/terminal/developers/agentData";
import type { DevContext } from "@/terminal/developers/context";
import { formatDay, formatDayTime, formatInt, formatMoney } from "@/terminal/developers/format";
import type { StatePatch } from "@/terminal/developers/state";

const ACCESS_LABELS: Record<AgentAccess, string> = {
  api: "API",
  mcp: "MCP",
  both: "API and MCP",
};
const ACCESS_LEVELS: AgentAccess[] = ["api", "mcp", "both"];

const STATUS_LABELS: Record<AgentStatus, string> = {
  active: "Active",
  paused: "Paused",
  revoked: "Revoked",
};

const PURPOSES = ["Treasury Moves", "Rebalancing", "Fee Sweeps", "Hedging", "Research", "Ops"];

const EXPIRY_CHOICES = [
  { v: "30", label: "In 30 Days" },
  { v: "60", label: "In 60 Days" },
  { v: "90", label: "In 90 Days" },
];

const NUMERIC_LIMITS: [field: "perAction" | "perDay" | "lev", label: string][] = [
  ["perAction", "Per Action (USD)"],
  ["perDay", "Per Day (USD)"],
  ["lev", "Max Leverage (x)"],
];

const ALLOWANCE_FIELDS = ["perAction", "perDay", "lev", "markets", "dests"] as const;

const PAUSE_BODY =
  "Its keys return 403 agent_paused at once, its MCP sessions close and its parked requests are cancelled. Reads keep working. Open orders stay open.";
const RESUME_BODY = "It goes back to work within its allowance.";

type SeededActivity = [
  channel: string,
  action: string,
  detail: string,
  amount: number | null,
  decision: string,
  hoursAgo: number,
];

const SEEDED_ACTIVITY: Record<string, SeededActivity[]> = {
  ag1: [
    [
      "MCP",
      "Requested Transfer",
      "Treasury to Lighter on Arbitrum",
      45e3,
      "Parked, over per day",
      0.6,
    ],
    ["MCP", "transfer", "Hyperliquid to Lighter", 18e3, "Allowed", 0.07],
    ["MCP", "get_balances", "All Venues", null, "Allowed", 0.08],
    ["MCP", "transfer", "Aster to Hyperliquid", 22e3, "Allowed", 3.2],
    ["MCP", "transfer", "Lighter to Variational", 21250, "Allowed", 6.5],
    ["MCP", "transfer", "Treasury to Aster", 3e4, "Denied, over per action", 7.1],
  ],
  ag2: [
    ["REST", "Fee Sweep", "Base to Treasury Wallet", 31250, "Allowed", 5],
    ["REST", "GET /v1/treasury/balances", "All Networks", null, "Allowed", 5.02],
    ["REST", "Fee Sweep", "Arbitrum to Treasury Wallet", 27900, "Allowed", 29],
  ],
  ag3: [
    [
      "REST",
      "Order",
      "Sell 30,000 USD BTC-PERP at 3x on Hyperliquid",
      3e4,
      "Parked, over per action",
      0.02,
    ],
    ["REST", "Order", "Buy 18,000 USD ETH-PERP at 2x on Lighter", 18e3, "Allowed", 0.4],
    ["MCP", "quote", "BTC-PERP, 20,000 USD", null, "Allowed", 0.41],
    ["REST", "Order", "Sell 19,800 USD BTC-PERP at 3x on Hyperliquid", 19800, "Allowed", 1.6],
    ["REST", "Order", "Buy 12,000 USD SOL-PERP on Aster", 12e3, "Denied, market not allowed", 2.3],
    ["REST", "Cancel Order", "ord_8Hk2Zp", null, "Allowed", 2.4],
  ],
  ag4: [
    ["MCP", "get_markets", "Perps, all venues", null, "Allowed", 0.2],
    ["MCP", "quote", "ETH-PERP, 50,000 USD", null, "Allowed", 0.9],
    ["MCP", "get_positions", "Company Book", null, "Allowed", 1],
    ["MCP", "place_order", "Buy 5,000 USD BTC-PERP", 5e3, "Denied, no trading allowance", 2.5],
  ],
  ag5: [
    ["MCP", "get_positions", "usr_8f2k1x", null, "Allowed", 49],
    ["MCP", "place_order", "Buy 500 USD BTC-PERP", 500, "Denied, no trading allowance", 50],
  ],
};

function parseAmount(text: unknown): number | null {
  const value = parseFloat(String(text ?? "").replace(/,/g, ""));
  return isFinite(value) && value >= 0 ? value : null;
}

function expiresIn(remainingMs: number): string {
  if (remainingMs <= 0) {
    return "Expired";
  }
  const minutes = Math.round(remainingMs / MINUTE_MS);
  return minutes < 60 ? minutes + "m" : Math.round(minutes / 60) + "h";
}

function maskedKey(key: AgentKey): string {
  return "ofa_" + key.env + "_••••" + key.last4;
}

/** AI agents, their allowances and approval queue, and the agent sheet. */
export function buildAgentsPage(ctx: DevContext) {
  const directory = agentDirectory(ctx);
  const { state, latest, agents, allPaused, statusOf, storedAgents } = directory;
  const { env, me } = ctx;

  const storedApprovals = () => latest().dvAppr || ctx.seeds.approvals;
  const mapAgents = (change: (agent: Agent) => Agent) => storedAgents().map(change);
  const closeRequestsOf = (agentId: string) =>
    storedApprovals().map((approval) =>
      approval.agent === agentId && !approval.done ? { ...approval, done: true } : approval,
    );
  const sessionsWithout = (agentId: string) =>
    directory.storedSessions().filter((session) => session.agent !== agentId);

  ctx.onConfirm(
    (kind) => kind.startsWith("ag"),
    (request, closing) => {
      const targetId = request.id || "";
      const agent = targetId
        ? storedAgents().find((candidate) => candidate.id === targetId)
        : undefined;
      const setStatus = (st: AgentStatus) =>
        mapAgents((candidate) => (candidate.id === targetId ? { ...candidate, st } : candidate));

      if (request.kind === "agPause" && agent) {
        ctx.update(
          {
            ...closing,
            dvAgents: setStatus("paused"),
            dvAppr: closeRequestsOf(targetId),
            dvMcpSes: sessionsWithout(targetId),
          },
          "Paused Agent",
          agent.name,
          agent.name + " paused. Its keys return 403 agent_paused.",
        );
      } else if (request.kind === "agResume" && agent) {
        ctx.update(
          { ...closing, dvAgents: setStatus("active") },
          "Resumed Agent",
          agent.name,
          agent.name + " resumed.",
        );
      } else if (request.kind === "agPauseAll") {
        ctx.update(
          {
            ...closing,
            dvAgPausedAll: true,
            dvAppr: storedApprovals().map((approval) =>
              approval.agent && !approval.done ? { ...approval, done: true } : approval,
            ),
            dvMcpSes: [],
          },
          "Paused All Agents",
          ctx.appName,
          "All agents paused. Parked requests were cancelled and MCP sessions closed.",
        );
      } else if (request.kind === "agResumeAll") {
        ctx.update(
          { ...closing, dvAgPausedAll: false },
          "Resumed All Agents",
          ctx.appName,
          "Agents resumed. Agents you paused one by one stay paused.",
        );
      } else if (request.kind === "agRevoke" && agent) {
        ctx.update(
          {
            ...closing,
            dvAgents: setStatus("revoked"),
            dvAgKeys: { ...(latest().dvAgKeys || {}), [targetId]: [] },
            dvAppr: closeRequestsOf(targetId),
            dvMcpSes: sessionsWithout(targetId),
            dvAgent: null,
          },
          "Revoked Agent",
          agent.name,
          agent.name + " revoked. Its keys stopped working.",
        );
      } else if (request.kind === "agKeyRevoke") {
        const [agentId, keyId] = targetId.split("|");
        ctx.update(
          {
            ...closing,
            dvAgKeys: {
              ...(latest().dvAgKeys || {}),
              [agentId]: directory.keysOf(agentId).filter((key) => key.id !== keyId),
            },
          },
          "Revoked Agent Key",
          directory.byId[agentId]?.name,
          "Key revoked.",
        );
      }
    },
  );

  const askPause = (agent: Agent) =>
    ctx.askConfirm({
      kind: "agPause",
      id: agent.id,
      title: "Pause " + agent.name + "?",
      body: PAUSE_BODY,
      cta: "Pause Agent",
      danger: true,
    });
  const askResume = (agent: Agent) =>
    ctx.askConfirm({
      kind: "agResume",
      id: agent.id,
      title: "Resume " + agent.name + "?",
      body: RESUME_BODY,
      cta: "Resume Agent",
      danger: false,
    });

  const openAgent = (agentId: string) => () => {
    ctx.setState({ dvAgent: agentId, dvAgEdit: null, dvAgD: null, ddOpen: null });
    const scroller = document.querySelector(".dv-main");
    if (scroller) {
      scroller.scrollTop = 0;
    }
  };

  const selected =
    state.dvAgent && ctx.page === "agents" ? directory.byId[state.dvAgent] || null : null;
  const teamNames = ctx.team.map((member) => member.name);
  const sponsorChoices = teamNames.map((name) => ({ v: name, label: name }));

  const requests = ctx.approvals
    .filter((approval) => approval.agent)
    .map((approval) => buildRequestRow(ctx, directory, approval, storedApprovals));
  const appr = ctx.sortCells("agq", requests, [
    ["Agent", "agent"],
    ["Request", "kind"],
    ["Amount (USD)", "amt", -1],
    ["Expires In", "exp"],
    ["Actions", null],
  ]);

  const rowsAll = agents.map((agent) => {
    const status = statusOf(agent);
    const perDay = agent.al.perDay;
    return {
      name: agent.name,
      purpose: agent.purpose,
      sponsor: agent.sponsor,
      access: ACCESS_LABELS[agent.access] || "MCP",
      status: STATUS_LABELS[status],
      stCls: "dv-st " + status,
      usedPct: perDay ? Math.min(100, Math.round((agent.used / perDay) * 100)) : 0,
      usedCls: "dv-bar dv-bar-w" + (perDay && agent.used / perDay >= 0.9 ? " is-hot" : ""),
      used: formatInt(agent.used),
      perDay: formatInt(perDay),
      last: agent.last ? ctx.ago(agent.last) : "Never",
      open: openAgent(agent.id),
      usedSort: agent.used,
      lastSort: agent.last || 0,
      statusSort: status === "active" ? 0 : status === "paused" ? 1 : 2,
      canPause: status === "active",
      canResume: agent.st === "paused" && !allPaused,
      pause: askPause(agent),
      resume: askResume(agent),
    };
  });
  type AgentRow = (typeof rowsAll)[number];
  const table = ctx.sortValues<AgentRow>("ag", rowsAll, [
    ["Agent", "name", (row) => row.name],
    ["Sponsor", "sponsor", (row) => row.sponsor],
    ["Status", "st", (row) => row.statusSort],
    ["Used Today (USD)", "used", (row) => row.usedSort, -1],
    ["Last Active", "last", (row) => row.lastSort, -1],
    ["Actions", "acts", null],
  ]);
  const pager = ctx.paginate("ag", table.rows, 8);

  const editing: AgentSection | null = state.dvAgEdit || null;
  const draft = state.dvAgD || {};
  const patchDraft = (patch: Record<string, string>) =>
    ctx.setState({ dvAgD: { ...(latest().dvAgD || {}), ...patch } });

  function editableSection(
    section: AgentSection,
    initialDraft: Record<string, string>,
    canSave: boolean,
    save: () => void,
  ) {
    const on = editing === section;
    return {
      on,
      view: !on,
      dis: directory.editLocked && !on,
      cls: "dv-card" + (on ? " is-editing" : ""),
      saveDis: !canSave,
      edit: () => ctx.setState({ dvAgEdit: section, dvAgD: { ...initialDraft }, ddOpen: null }),
      cancel: () => ctx.setState({ dvAgEdit: null, dvAgD: null, ddOpen: null }),
      save,
    };
  }

  function buildDetail(agent: Agent) {
    const status = statusOf(agent);
    const allowance = agent.al;
    const draftName = String(draft.name || "").trim();
    const detailsDirty =
      editing === "det" &&
      !!draftName &&
      (draftName !== agent.name ||
        draft.purpose !== agent.purpose ||
        draft.sponsor !== agent.sponsor ||
        draft.access !== agent.access);

    const allowanceDraft = {
      perAction: formatInt(allowance.perAction),
      perDay: formatInt(allowance.perDay),
      lev: String(allowance.lev),
      markets: allowance.markets,
      dests: allowance.dests,
      expDays: String(Math.max(1, Math.round((allowance.exp - ctx.minuteNow) / DAY_MS))),
    };
    const limitsValid = NUMERIC_LIMITS.every(([field]) => parseAmount(draft[field]) !== null);
    const allowanceDirty =
      editing === "al" &&
      limitsValid &&
      (parseAmount(draft.perAction) !== allowance.perAction ||
        parseAmount(draft.perDay) !== allowance.perDay ||
        parseAmount(draft.lev) !== allowance.lev ||
        String(draft.markets || "").trim() !== allowance.markets ||
        String(draft.dests || "").trim() !== allowance.dests ||
        draft.expDays !== allowanceDraft.expDays);

    const closeEdit = { dvAgEdit: null, dvAgD: null, ddOpen: null };
    const e = {
      det: editableSection(
        "det",
        {
          name: agent.name,
          purpose: agent.purpose,
          sponsor: agent.sponsor,
          access: agent.access,
        },
        detailsDirty,
        () => {
          if (!detailsDirty) {
            return;
          }
          ctx.update(
            {
              dvAgents: mapAgents((candidate) =>
                candidate.id === agent.id
                  ? {
                      ...candidate,
                      name: draftName,
                      purpose: draft.purpose,
                      sponsor: draft.sponsor,
                      access: draft.access as AgentAccess,
                    }
                  : candidate,
              ),
              ...closeEdit,
            },
            "Updated Agent",
            draftName,
            "Saved.",
          );
        },
      ),
      al: editableSection("al", allowanceDraft, allowanceDirty, () => {
        if (!allowanceDirty) {
          return;
        }
        const next: AgentAllowance = {
          perAction: parseAmount(draft.perAction) ?? 0,
          perDay: parseAmount(draft.perDay) ?? 0,
          lev: parseAmount(draft.lev) ?? 0,
          markets: String(draft.markets || "").trim() || "None",
          dests: String(draft.dests || "").trim() || "None",
          exp: ctx.minuteNow + parseInt(draft.expDays, 10) * DAY_MS,
        };
        const changes: string[] = [];
        if (next.perAction !== allowance.perAction) {
          changes.push(
            "per action " + formatInt(allowance.perAction) + " to " + formatInt(next.perAction),
          );
        }
        if (next.perDay !== allowance.perDay) {
          changes.push("per day " + formatInt(allowance.perDay) + " to " + formatInt(next.perDay));
        }
        if (next.lev !== allowance.lev) {
          changes.push("leverage " + allowance.lev + " to " + next.lev);
        }
        ctx.update(
          {
            dvAgents: mapAgents((candidate) =>
              candidate.id === agent.id ? { ...candidate, al: next } : candidate,
            ),
            ...closeEdit,
          },
          "Updated Allowance",
          agent.name + (changes.length ? ", " + changes.join(", ") : ""),
          "Allowance saved for " + agent.name + ".",
        );
      }),
    };

    const dd = {
      name: draft.name || "",
      onName: (event: ChangeEvent<HTMLInputElement>) => patchDraft({ name: event.target.value }),
      purposeDD: ctx.dropdown(
        "dv-ag-purpose",
        "Purpose",
        PURPOSES.map((purpose) => ({ v: purpose, label: purpose })),
        draft.purpose || agent.purpose,
        (purpose) => patchDraft({ purpose }),
      ),
      sponsorDD: ctx.dropdown(
        "dv-ag-sponsor",
        "Sponsor",
        sponsorChoices,
        draft.sponsor || agent.sponsor,
        (sponsor) => patchDraft({ sponsor }),
      ),
      accessSeg: ACCESS_LEVELS.map((access) => {
        const selected = (draft.access || agent.access) === access;
        return {
          label: ACCESS_LABELS[access],
          cls: selected ? "is-on" : "",
          pressed: selected ? ("true" as const) : ("false" as const),
          pick: () => patchDraft({ access }),
        };
      }),
    };

    const onField = {} as Record<
      (typeof ALLOWANCE_FIELDS)[number],
      (event: ChangeEvent<HTMLInputElement>) => void
    >;
    ALLOWANCE_FIELDS.forEach((field) => {
      onField[field] = (event) => patchDraft({ [field]: event.target.value });
    });
    const customExpiry =
      draft.expDays && !EXPIRY_CHOICES.some((choice) => choice.v === draft.expDays)
        ? [{ v: draft.expDays, label: "In " + draft.expDays + " days" }]
        : [];
    const ad = {
      perAction: draft.perAction || "",
      perDay: draft.perDay || "",
      lev: draft.lev || "",
      markets: draft.markets || "",
      dests: draft.dests || "",
      on: onField,
      expDD: ctx.dropdown(
        "dv-ag-exp",
        "Expires",
        [...EXPIRY_CHOICES, ...customExpiry],
        draft.expDays || "",
        (expDays) => patchDraft({ expDays }),
      ),
    };

    const envKeys = directory.keysOf(agent.id).filter((key) => key.env === env);
    const keys = ctx.sortCells(
      "agk",
      envKeys.map((key) => ({
        key: maskedKey(key),
        created: formatDay(key.created),
        used: key.used ? ctx.ago(key.used) : "Never",
        exp: formatDay(key.exp),
        revoke: ctx.askConfirm({
          kind: "agKeyRevoke",
          id: agent.id + "|" + key.id,
          title: "Revoke This Key?",
          body: maskedKey(key) + " stops working at once. Clients using it lose access.",
          cta: "Revoke Key",
          danger: true,
        }),
      })),
      [
        ["Key", "key"],
        ["Created", "created", -1],
        ["Last Used", "used", -1],
        ["Expires", "exp"],
        ["Actions", null],
      ],
    );

    const recorded = (state.dvAgAct || [])
      .filter((entry) => entry.agent === agent.id && entry.env === env)
      .map((entry) => ({
        when: formatDayTime(entry.at),
        ch: entry.ch,
        action: entry.action,
        detail: entry.detail,
        amt: entry.amt != null ? formatInt(entry.amt) : "",
        dec: entry.dec,
        decCls: /^Rejected|^Denied/.test(entry.dec) ? "dv-bad" : "",
      }));
    const seeded = (SEEDED_ACTIVITY[agent.id] || []).map(
      ([channel, action, detail, amount, decision, hoursAgo]) => ({
        when: formatDayTime(ctx.minuteNow - hoursAgo * HOUR_MS),
        ch: channel,
        action,
        detail,
        amt: amount != null ? formatInt(amount * ctx.moneyScale) : "",
        dec: decision,
        decCls: /^Denied/.test(decision) ? "dv-bad" : "",
      }),
    );
    const act = ctx.sortCells("aga", [...recorded, ...seeded], [
      ["Time", "when", -1],
      ["Channel", "ch"],
      ["Action", "action"],
      ["Amount (USD)", "amt", -1],
      ["Decision", "dec"],
    ]);

    const d = {
      name: agent.name,
      purpose: agent.purpose,
      sponsor: agent.sponsor,
      access: ACCESS_LABELS[agent.access] || "MCP",
      status:
        STATUS_LABELS[status] +
        (status === "paused" && allPaused && agent.st !== "paused" ? ", all agents paused" : ""),
      stCls: "dv-val",
      created: formatDay(agent.created),
      paused: status === "paused" && agent.st === "paused",
      canPause: status === "active",
      pause: askPause(agent),
      resume: askResume(agent),
      revoke: ctx.askConfirm({
        kind: "agRevoke",
        id: agent.id,
        title: "Revoke " + agent.name + "?",
        body: "Its keys stop working for good, MCP sessions close and parked requests are cancelled. This cannot be undone.",
        cta: "Revoke Agent",
        danger: true,
      }),
      al: {
        perAction: formatInt(allowance.perAction),
        perDay: formatInt(allowance.perDay),
        lev: allowance.lev ? String(allowance.lev) : "No Trading",
        markets: allowance.markets,
        dests: allowance.dests,
      },
      used: formatInt(agent.used) + " of " + formatInt(allowance.perDay),
      expires: formatDay(allowance.exp),
      hasKeys: envKeys.length > 0,
      noKeys: envKeys.length === 0,
      keys,
      newKey: () => {
        const last4 = hashString(agent.id + Date.now())
          .toString(16)
          .slice(-4);
        const full =
          "ofa_" +
          env +
          "_" +
          hashString("a" + Date.now()).toString(36) +
          hashString("b" + agent.id).toString(36) +
          last4;
        const key: AgentKey = {
          id: "k" + Date.now(),
          env,
          last4,
          created: Date.now(),
          used: null,
          exp: allowance.exp,
        };
        ctx.update(
          {
            dvAgKeys: {
              ...(latest().dvAgKeys || {}),
              [agent.id]: [key, ...directory.keysOf(agent.id)],
            },
            dvSheet: "keyShow",
            dvF: { full, name: agent.name },
          },
          "Created Agent Key",
          agent.name,
        );
      },
      act,
    };
    return { d, dd, ad, e };
  }

  if (selected) {
    ctx.header.title = selected.name;
  }

  const ag = {
    isList: !selected,
    isDetail: !!selected,
    listActs: ctx.page === "agents" && !selected,
    detActs: ctx.page === "agents" && !!selected,
    allPaused,
    canPauseAll: !allPaused,
    pauseAll: ctx.askConfirm({
      kind: "agPauseAll",
      title: "Pause All Agents?",
      body: "Every agent key returns 403 agent_paused at once, MCP sessions close and parked requests are cancelled. Open orders stay open and positions are never closed for you.",
      cta: "Pause All Agents",
      danger: true,
    }),
    resumeAll: ctx.askConfirm({
      kind: "agResumeAll",
      title: "Resume All Agents?",
      body: "Agents go back to work within their allowances. Agents you paused one by one stay paused.",
      cta: "Resume Agents",
      danger: false,
    }),
    create: ctx.openSheet("agent", {
      purpose: "Rebalancing",
      sponsor: me,
      access: "mcp",
      perAction: "10000",
      perDay: "50000",
      lev: "0",
      exp: "90",
    }),
    back: () => ctx.setState({ dvAgent: null, dvAgEdit: null, dvAgD: null }),
    hasAppr: requests.length > 0,
    appr,
    heads: table.heads,
    pager,
    rows: pager.rows,
    hasRows: rowsAll.length > 0,
    noRows: rowsAll.length === 0,
    /** The open agent's detail view; null while the list is showing. */
    detail: selected ? buildDetail(selected) : null,
  };

  return {
    ag,
    af: state.dvSheet === "agent" ? buildAgentForm(ctx, directory, sponsorChoices) : null,
  };
}

function buildRequestRow(
  ctx: DevContext,
  directory: AgentDirectory,
  approval: Approval,
  storedApprovals: () => Approval[],
) {
  const { env, me } = ctx;
  const { latest } = directory;
  const isTrade = approval.cat === "trade";
  const sponsoredByMe = approval.sponsor === me;
  const remaining = approval.at + (isTrade ? 5 * MINUTE_MS : 24 * HOUR_MS) - ctx.state.now;
  const amountUsd = approval.amt * ctx.moneyScale;
  const amount = formatMoney(amountUsd);
  const destination = approval.dest + (approval.net ? " on " + approval.net : "");

  const decide = (approved: boolean) => {
    const activity: AgentActivity = {
      id: "x" + Date.now() + Math.floor(Math.random() * 1e4),
      agent: approval.agent || "",
      env,
      at: Date.now(),
      ch: isTrade ? "REST" : "MCP",
      action: approval.kind,
      detail: destination,
      amt: amountUsd,
      dec: (approved ? "Approved by " : "Rejected by ") + me,
    };
    const patch: StatePatch = {
      dvAppr: storedApprovals().map((candidate) =>
        candidate.id === approval.id
          ? { ...candidate, done: true, apv: approved ? [...candidate.apv, me] : candidate.apv }
          : candidate,
      ),
      dvAgAct: [activity, ...(latest().dvAgAct || [])],
    };
    if (approved && !isTrade) {
      const movement = {
        id: "tx" + Date.now(),
        env,
        kind: approval.kind,
        amt: amountUsd,
        net: approval.net,
        st: "Completed",
        at: Date.now(),
      };
      patch.dvTx = [movement, ...(latest().dvTx || [])];
    }
    ctx.update(
      patch,
      (approved ? "Approved " : "Rejected ") + "agent request",
      approval.by + ", " + approval.kind.toLowerCase() + " " + amount + " USD",
      approved
        ? isTrade
          ? "Approved. The order goes to " + approval.net + " now."
          : "Approved. " + amount + " USD is on its way to " + approval.dest + "."
        : "Rejected. Nothing happened and " + approval.by + " was told.",
    );
  };

  return {
    agent: approval.by,
    sponsorLine: "Sponsor " + approval.sponsor,
    kind: approval.kind,
    dest: destination,
    amt: amount,
    limit: approval.limit,
    exp: expiresIn(remaining),
    canApprove: !sponsoredByMe,
    cantApprove: sponsoredByMe,
    why: "You sponsor this agent. Someone else on your team has to approve its requests.",
    approve: () => decide(true),
    reject: () => decide(false),
  };
}

function buildAgentForm(
  ctx: DevContext,
  directory: AgentDirectory,
  sponsorChoices: { v: string; label: string }[],
) {
  const { env, me, form } = ctx;
  const { latest } = directory;
  const name = ctx.formText("name").trim();
  const limitOf = (field: string) => parseFloat(String(form[field] || "0").replace(/,/g, ""));
  const limitsValid = NUMERIC_LIMITS.every(([field]) => {
    const value = limitOf(field);
    return isFinite(value) && value >= 0;
  });
  const blocked = !name || !limitsValid;
  const setFormField = (field: string) => (value: string) =>
    ctx.setState({ dvF: { ...(latest().dvF || {}), [field]: value } });

  return {
    name: ctx.formText("name"),
    onName: ctx.bindField("name"),
    purposes: PURPOSES.map((purpose) => {
      const selected = form.purpose === purpose;
      return {
        label: purpose,
        on: selected ? ("true" as const) : ("false" as const),
        cls: "au-chip" + (selected ? " is-on" : ""),
        pick: ctx.setField("purpose", purpose),
      };
    }),
    sponsorDD: ctx.dropdown(
      "dv-af-sponsor",
      "Sponsor",
      sponsorChoices,
      ctx.formText("sponsor") || me,
      setFormField("sponsor"),
    ),
    access: ACCESS_LEVELS.map((access) => {
      const selected = (ctx.formText("access") || "mcp") === access;
      return {
        label: ACCESS_LABELS[access],
        cls: selected ? "is-on" : "",
        pressed: selected ? ("true" as const) : ("false" as const),
        pick: ctx.setField("access", access),
      };
    }),
    limits: NUMERIC_LIMITS.map(([field, label]) => ({
      label,
      val: form[field] == null ? "" : String(form[field]),
      on: ctx.bindField(field),
    })),
    expDD: ctx.dropdown(
      "dv-af-exp",
      "Expires",
      EXPIRY_CHOICES,
      ctx.formText("exp") || "90",
      setFormField("exp"),
    ),
    ctaDis: blocked,
    submit: () => {
      if (blocked) {
        return;
      }
      const id = "ag" + Date.now();
      const last4 = hashString(id).toString(16).slice(-4);
      const full =
        "ofa_" +
        env +
        "_" +
        hashString("c" + Date.now()).toString(36) +
        hashString("d" + id).toString(36) +
        last4;
      const leverage = limitOf("lev") || 0;
      const agent: Agent = {
        id,
        name,
        purpose: ctx.formText("purpose") || "Ops",
        sponsor: ctx.formText("sponsor") || me,
        access: (ctx.formText("access") || "mcp") as AgentAccess,
        st: "active",
        created: Date.now(),
        last: null,
        used: 0,
        al: {
          perAction: limitOf("perAction") || 0,
          perDay: limitOf("perDay") || 0,
          lev: leverage,
          markets: leverage > 0 ? "Any" : "None",
          dests: "Own Venue Accounts",
          exp: Date.now() + parseInt(ctx.formText("exp") || "90", 10) * DAY_MS,
        },
      };
      const key: AgentKey = {
        id: "k" + Date.now(),
        env,
        last4,
        created: Date.now(),
        used: null,
        exp: agent.al.exp,
      };
      ctx.update(
        {
          dvAgents: [...directory.storedAgents(), agent],
          dvAgKeys: { ...(latest().dvAgKeys || {}), [id]: [key] },
          dvAgent: id,
          dvSheet: "keyShow",
          dvF: { full, name },
        },
        "Created Agent",
        name,
      );
    },
  };
}
