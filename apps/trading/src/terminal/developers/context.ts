import type { ChangeEvent } from "react";
import type { Venue } from "@openfutures/core";
import {
  CURRENT_MEMBER,
  DEFAULT_APP_NAME,
  DEFAULT_POLICIES,
  MINUTE_MS,
  PAGE_HELP,
  NAV_GROUPS,
  seedApprovals,
  seedHooks,
  seedKeys,
  seedTeam,
  type DevEnv,
  type PageId,
} from "@/data/developers";
import { SPOT_VENUES } from "@/data/spot";
import { VENUES } from "@/data/venues";
import type { Terminal, TerminalState } from "@/terminal/Terminal";
import { formatAgo, sortableValue } from "@/terminal/developers/format";
import { seedTreasuryTx, seedUsers } from "@/terminal/developers/seeds";
import type {
  AuditEntry,
  ConfirmRequest,
  DevelopersState,
  FormDraft,
  SheetId,
  StatePatch,
} from "@/terminal/developers/state";

export interface DevDeps {
  terminal: Terminal;
  /** State as rendered; handlers read `terminal.state` again when they run. */
  state: TerminalState;
  isMobile: boolean;
  showToast: (text: string) => void;
}

export interface DropdownChoice<Value extends string> {
  v: Value;
  label: string;
  img?: string;
}

/** Sortable column of a table whose rows already hold display text: label, row key, first direction. */
export type CellColumn = [label: string, key: string | null, firstDirection?: number];

/** Sortable column with its own sort value: label, id, accessor (null for unsortable), first direction. */
export type ValueColumn<Row> = [
  label: string,
  id: string,
  value: ((row: Row) => string | number) | null,
  firstDirection?: number,
];

export interface TableHead {
  label: string;
  has: boolean;
  plain: boolean;
  cls: string;
  aria: "ascending" | "descending" | "none";
  /** Path of the direction arrow. */
  arrow: string;
  toggle: () => void;
}

export type ConfirmHandler = (request: ConfirmRequest, closing: StatePatch) => void;

const ARROW_UP = "M18 15l-6-6-6 6";
const ARROW_DOWN = "M6 9l6 6 6-6";

function uniqueVenues(venues: Venue[]): Venue[] {
  const seen = new Set<string>();
  return venues.filter((venue) => !seen.has(venue.id) && seen.add(venue.id));
}

/**
 * Everything the console's page builders share: the selected environment and page, formatters
 * bound to the clock, state helpers, form/sheet/dropdown/table helpers and the seeded data that
 * more than one page reads.
 */
export function createDevContext({ terminal, state: renderedState, isMobile, showToast }: DevDeps) {
  const state = renderedState as DevelopersState;
  const latest = () => terminal.state as DevelopersState;
  const setState = (patch: StatePatch) => terminal.setState(patch);

  const env: DevEnv = state.dvEnv === "live" ? "live" : "test";
  const isLive = env === "live";
  const page: PageId = state.dvPage || "overview";
  const appName = state.dvAppName || DEFAULT_APP_NAME;
  /** The clock rounded down to the minute, so seeded timestamps do not shift every second. */
  const minuteNow = Math.floor(state.now / MINUTE_MS) * MINUTE_MS;

  const seeds = {
    keys: seedKeys(minuteNow),
    hooks: seedHooks(minuteNow),
    team: seedTeam(minuteNow),
    approvals: seedApprovals(minuteNow),
  };
  const keys = state.dvKeys || seeds.keys;
  const hooks = (state.dvHooks || seeds.hooks).filter((hook) => hook.env === env);
  const team = state.dvTeam || seeds.team;
  const approvals = (state.dvAppr || seeds.approvals).filter(
    (approval) => approval.env === env && !approval.done,
  );
  const policies = state.dvPol || DEFAULT_POLICIES;

  const users = seedUsers(env, minuteNow);
  users.forEach((user) => {
    const frozen = (state.dvFrozen || {})[user.id];
    const tier = (state.dvTier || {})[user.id];
    if (frozen != null) {
      user.st = frozen ? "frozen" : user.st === "frozen" ? "active" : user.st;
    }
    if (tier != null) {
      user.tier = tier;
    }
  });

  const secretLast4 = (state.dvSk4 || {})[env] || (isLive ? "4f2a" : "c81b");
  const secretKey = "sk_" + env + "_51HqLm" + (isLive ? "Ra93Kp" : "Ty41Gs") + "Nv0e" + secretLast4;

  const perpVenues: Venue[] = VENUES;
  const spotVenues: Venue[] = SPOT_VENUES;
  const venueById: Record<string, Venue> = {};
  [...spotVenues, ...perpVenues].forEach((venue) => {
    venueById[venue.id] = venue;
  });

  const tableHeads: Record<string, TableHead[]> = {};
  const confirmHandlers: { matches: (kind: string) => boolean; run: ConfirmHandler }[] = [];
  const form: FormDraft = state.dvF || {};

  function audit(action: string, target: string): AuditEntry[] {
    const entry: AuditEntry = {
      id: "a" + Date.now() + Math.floor(Math.random() * 1e4),
      actor: CURRENT_MEMBER,
      action,
      target,
      at: Date.now(),
      env,
    };
    return [entry, ...(latest().dvAudit || [])];
  }

  function toggleSort(tableId: string, key: string, firstDirection: number) {
    return () => {
      const current = (latest().dvSort || {})[tableId];
      const sorts = { ...(latest().dvSort || {}) };
      if (current && current.k === key && current.d === firstDirection) {
        sorts[tableId] = { k: key, d: -firstDirection };
      } else if (current && current.k === key) {
        delete sorts[tableId];
      } else {
        sorts[tableId] = { k: key, d: firstDirection };
      }
      setState({ dvSort: sorts, dvPg: { ...(latest().dvPg || {}), [tableId]: 0 } });
    };
  }

  function tableHead(
    label: string,
    sortable: boolean,
    active: boolean,
    direction: number,
    toggle: () => void,
  ): TableHead {
    return {
      label,
      has: sortable,
      plain: !sortable,
      cls: "dv-thb" + (active ? " is-on" : ""),
      aria: active ? (direction > 0 ? "ascending" : "descending") : "none",
      arrow: active && direction > 0 ? ARROW_UP : ARROW_DOWN,
      toggle,
    };
  }

  return {
    terminal,
    state,
    latest,
    setState,
    /** Typed view of terminal state for a page that declares its own keys. */
    stateOf: <PageState>() => state as DevelopersState & PageState,
    latestOf: <PageState>() => terminal.state as DevelopersState & PageState,
    isMobile,
    showToast,

    env,
    isLive,
    page,
    appName,
    me: CURRENT_MEMBER,
    minuteNow,
    /** Page title and help shown in the header; a page may replace them for a detail view. */
    header: {
      title:
        NAV_GROUPS.flatMap((group) => group[1]).find((item) => item[0] === page)?.[1] ?? "Overview",
      help: PAGE_HELP[page] || "",
    },

    seeds,
    keys,
    /** Webhook endpoints of the selected environment. */
    hooks,
    team,
    /** Open approvals of the selected environment, treasury moves and agent requests alike. */
    approvals,
    policies,
    policiesEdited: !!state.dvPol,
    users,
    treasuryTx: [
      ...(state.dvTx || []).filter((tx) => tx.env === env),
      ...seedTreasuryTx(env, minuteNow),
    ],
    /** Test-environment money is a hundredth of live. */
    moneyScale: isLive ? 1 : 0.01,
    pendingMoves: approvals.filter((approval) => approval.cat !== "trade").length,
    agentRequests: approvals.filter((approval) => approval.agent).length,
    failingHooks: hooks.filter((hook) => hook.status === "failing").length,

    publishableKey: "pk_" + env + "_51HqLm" + (isLive ? "X7c9Tz" : "Q2r8Vd") + "Halo",
    secretKey,
    secretLast4,
    maskedSecretKey: "sk_" + env + "_••••••••••••" + secretLast4,

    perpVenues,
    spotVenues,
    /** Perp venues followed by the spot-only ones. */
    allVenues: uniqueVenues([...perpVenues, ...spotVenues]),
    /** A venue by id, the perp listing winning where a venue offers both. */
    venue: (id: string): Pick<Venue, "id" | "name" | "logo"> =>
      venueById[id] || { id, name: id, logo: "" },

    ago: (timestamp: number) => formatAgo(timestamp, state.now),

    /** Applies a state change, optionally recording it in the audit log and showing a toast. */
    update(patch: StatePatch, action?: string, target?: string, toast?: string) {
      setState(action ? { ...patch, dvAudit: audit(action, target || "") } : patch);
      if (toast) {
        showToast(toast);
      }
    },
    audit,
    goPage: (target: PageId) => () => setState({ dvPage: target }),

    /** Click handler that copies `text` and confirms with "`label`." */
    copy(text: string, label?: string) {
      return () => {
        try {
          navigator.clipboard?.writeText(text);
        } catch {
          // clipboard access can be denied; the toast still confirms the intent
        }
        showToast((label || "Copied") + ".");
      };
    },

    form,
    formText: (key: string) => String(form[key] || ""),
    /** Change handler for a text input or checkbox bound to one field of the sheet's form. */
    bindField(key: string) {
      return (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement> | string | boolean) => {
        const value =
          typeof event === "object"
            ? event.target instanceof HTMLInputElement && event.target.type === "checkbox"
              ? event.target.checked
              : event.target.value
            : event;
        setState({ dvF: { ...(latest().dvF || {}), [key]: value } });
      };
    },
    setField(key: string, value: string | boolean) {
      return () => setState({ dvF: { ...(latest().dvF || {}), [key]: value } });
    },
    openSheet(sheet: SheetId, initialForm?: FormDraft) {
      return () => setState({ dvSheet: sheet, dvF: initialForm || {}, ddOpen: null });
    },
    closeSheet() {
      setState({ dvSheet: null, dvF: null, dvConfirm: null, ddOpen: null });
    },
    askConfirm(request: ConfirmRequest) {
      return () => setState({ dvSheet: "confirm", dvF: {}, dvConfirm: request });
    },
    /** Registers what the confirm sheet does for a `kind` (or every kind a predicate accepts). */
    onConfirm(kind: string | ((kind: string) => boolean), run: ConfirmHandler) {
      confirmHandlers.push({
        matches: typeof kind === "string" ? (candidate) => candidate === kind : kind,
        run,
      });
    },
    confirmHandlers,

    dropdown<Value extends string>(
      id: string,
      label: string,
      choices: DropdownChoice<Value>[],
      value: string,
      onPick: (value: Value) => void,
    ) {
      const open = state.ddOpen === id;
      const current = choices.find((choice) => choice.v === value) || choices[0];
      return {
        label,
        cur: current.label,
        open,
        openStr: open ? ("true" as const) : ("false" as const),
        btnCls: "dd-btn dv-ddb" + (open ? " is-open" : ""),
        toggle: () => setState({ ddOpen: open ? null : id }),
        close: () => setState({ ddOpen: null }),
        opts: choices.map((choice) => {
          const selected = choice.v === value;
          return {
            label: choice.label,
            img: choice.img || "",
            hasImg: !!choice.img,
            cls: "dd-opt" + (selected ? " is-on" : ""),
            sel: selected ? ("true" as const) : ("false" as const),
            pick: () => {
              setState({ ddOpen: null });
              onPick(choice.v);
            },
          };
        }),
      };
    },

    switchState: (on: boolean) => ({
      cls: "dv-sw" + (on ? " is-on" : ""),
      str: on ? ("true" as const) : ("false" as const),
    }),

    /** One page of `rows` plus the numbered pager for the table `tableId`. */
    paginate<Row>(tableId: string, rows: Row[], pageSize: number) {
      const total = rows.length;
      const pageCount = Math.max(1, Math.ceil(total / pageSize));
      const current = Math.min((state.dvPg || {})[tableId] || 0, pageCount - 1);
      const start = current * pageSize;
      const go = (target: number) => () =>
        setState({
          dvPg: {
            ...(latest().dvPg || {}),
            [tableId]: Math.max(0, Math.min(pageCount - 1, target)),
          },
        });
      const shown: number[] = [];
      for (let index = 0; index < pageCount; index++) {
        if (
          pageCount <= 7 ||
          index === 0 ||
          index === pageCount - 1 ||
          Math.abs(index - current) <= 1 ||
          (current <= 2 && index <= 3) ||
          (current >= pageCount - 3 && index >= pageCount - 4)
        ) {
          shown.push(index);
        }
      }
      const nums: { label: string; cls: string; cur: "page" | "false"; go: () => void }[] = [];
      shown.forEach((index, position) => {
        if (position > 0 && index - shown[position - 1] > 1) {
          nums.push({ label: "…", cls: "pgx-n pgx-gap", cur: "false", go: () => {} });
        }
        nums.push({
          label: String(index + 1),
          cls: "pgx-n" + (index === current ? " is-on" : ""),
          cur: index === current ? "page" : "false",
          go: go(index),
        });
      });
      return {
        rows: rows.slice(start, start + pageSize),
        multi: pageCount > 1,
        nums,
        text: total
          ? start + 1 + " to " + Math.min(total, start + pageSize) + " of " + total
          : "0 results",
        prev: go(current - 1),
        next: go(current + 1),
        prevDis: current === 0,
        nextDis: current >= pageCount - 1,
      };
    },

    /**
     * Sorts rows by the displayed text of the active column and publishes the table's column
     * heads as `dev._h[tableId]`.
     */
    sortCells<Row extends object>(tableId: string, rows: Row[], columns: CellColumn[]): Row[] {
      const sort = (state.dvSort || {})[tableId] || null;
      let sorted = rows;
      if (sort?.k) {
        const cell = (row: Row) => sortableValue((row as Record<string, unknown>)[sort.k]);
        sorted = rows.slice().sort((rowA, rowB) => {
          const a = cell(rowA);
          const b = cell(rowB);
          const aIsText = typeof a === "string";
          if (aIsText !== (typeof b === "string")) {
            return (aIsText ? 1 : -1) * sort.d;
          }
          return (a > b ? 1 : a < b ? -1 : 0) * sort.d;
        });
      }
      tableHeads[tableId] = columns.map(([label, key, firstDirection]) =>
        tableHead(
          label,
          !!key,
          !!(sort && sort.k === key),
          sort ? sort.d : 1,
          toggleSort(tableId, key || "", firstDirection || 1),
        ),
      );
      return sorted;
    },

    /** Sorts rows by each column's own accessor and returns them with the column heads. */
    sortValues<Row>(
      tableId: string,
      rows: Row[],
      columns: ValueColumn<Row>[],
      defaultSort?: { k: string; d: number },
    ) {
      const sort = (state.dvSort || {})[tableId] || defaultSort || null;
      const value = sort ? columns.find((column) => column[1] === sort.k)?.[2] : null;
      let sorted = rows;
      if (sort && value) {
        sorted = rows.slice().sort((rowA, rowB) => {
          let a = value(rowA);
          let b = value(rowB);
          if (typeof a === "string" || typeof b === "string") {
            a = String(a).toLowerCase();
            b = String(b).toLowerCase();
          }
          return (a > b ? 1 : a < b ? -1 : 0) * sort.d;
        });
      }
      return {
        rows: sorted,
        heads: columns.map(([label, id, accessor, firstDirection]) =>
          tableHead(
            label,
            !!accessor,
            !!(sort && sort.k === id),
            sort ? sort.d : 1,
            toggleSort(tableId, id, firstDirection || 1),
          ),
        ),
      };
    },
    tableHeads,
  };
}

export type DevContext = ReturnType<typeof createDevContext>;
