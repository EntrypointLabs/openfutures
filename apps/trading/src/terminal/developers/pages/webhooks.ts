import { hashString, seededRandom } from "@openfutures/core";
import { MINUTE_MS, type WebhookEndpoint } from "@/data/developers";
import type { CellColumn, DevContext } from "@/terminal/developers/context";
import { formatDayTime } from "@/terminal/developers/format";
import type { FormDraft } from "@/terminal/developers/state";

interface Delivery {
  ev: string;
  code: number;
  att: number;
  at: number;
}

interface WebhooksState {
  /** Id of the endpoint whose details are expanded. */
  dvHookOpen?: string | null;
  /** Test deliveries sent in this session, newest first, per endpoint id. */
  dvDel?: Record<string, Delivery[]>;
  /** Endpoints whose signing secret is revealed. */
  dvSec?: Record<string, boolean>;
}

/** Draft of the endpoint sheet. */
interface HookDraft {
  url?: string;
  ev?: Record<string, boolean>;
}

const EVENT_GROUPS: [title: string, events: string[]][] = [
  ["Orders", ["order.created", "order.filled", "order.partially_filled", "order.canceled"]],
  ["Positions", ["position.opened", "position.closed", "position.liquidated"]],
  ["Wallets", ["deposit.confirmed", "withdrawal.requested", "withdrawal.completed"]],
  ["Users", ["user.created", "user.kyc_approved", "user.frozen"]],
  ["Markets and Treasury", ["market.paused", "treasury.balance_low", "approval.requested"]],
];

const STATUS_LABELS: Record<WebhookEndpoint["status"], string> = {
  enabled: "Enabled",
  paused: "Paused",
  failing: "Failing",
};

const STATUS_CLASSES: Record<WebhookEndpoint["status"], string> = {
  enabled: "active",
  paused: "review",
  failing: "frozen",
};

const STATUS_RANK: Record<WebhookEndpoint["status"], number> = {
  enabled: 0,
  paused: 1,
  failing: 2,
};

const DELIVERY_COLUMNS: CellColumn[] = [
  ["Event", "ev"],
  ["Status", "code"],
  ["Attempt", "att", -1],
  ["Time", "when", -1],
  ["Resend", null],
];

const SECRET_SUFFIX = "b0Yq3Lm81Zt";
const SHOWN_DELIVERIES = 8;

function seededDeliveries(hook: WebhookEndpoint): Delivery[] {
  const rng = seededRandom(hashString(hook.id + "del"));
  let at = hook.last;
  return [0, 1, 2, 3, 4, 5, 6].map((index) => {
    const ev = hook.events[Math.floor(rng() * hook.events.length)];
    const failed = hook.status === "failing" && rng() < 0.6;
    if (index) {
      at -= (4 + rng() * 40) * MINUTE_MS;
    }
    return { ev, code: failed ? 500 : 200, att: failed ? 1 + Math.floor(rng() * 3) : 1, at };
  });
}

/** Webhook endpoints, their deliveries and the endpoint sheet. */
export function buildWebhooksPage(ctx: DevContext) {
  const state = ctx.stateOf<WebhooksState>();
  const storedHooks = () => ctx.latest().dvHooks || ctx.seeds.hooks;
  const openId = state.dvHookOpen;

  ctx.onConfirm("delHook", (request, closing) => {
    ctx.update(
      {
        ...closing,
        dvHooks: storedHooks().filter((hook) => hook.id !== request.id),
        dvHookOpen: null,
      },
      "Deleted Endpoint",
      request.id,
      "Endpoint deleted.",
    );
  });

  ctx.sortCells("del", [], DELIVERY_COLUMNS);

  const rowsAll = ctx.hooks.map((hook) => {
    const open = openId === hook.id;
    const revealed = !!(state.dvSec || {})[hook.id];
    const failing = hook.status === "failing";
    const [host, ...pathParts] = hook.url.replace("https://", "").split("/");
    const secret = "whsec_" + hook.sec + SECRET_SUFFIX;
    const deliveries = [...((state.dvDel || {})[hook.id] || []), ...seededDeliveries(hook)]
      .slice(0, SHOWN_DELIVERIES)
      .map((delivery) => ({
        ev: delivery.ev,
        code: String(delivery.code),
        codeCls: delivery.code >= 400 ? "dv-code bad" : "dv-code",
        att: String(delivery.att),
        when: formatDayTime(delivery.at),
        resend: () =>
          ctx.update(
            {},
            "Resent Event",
            delivery.ev + " to " + host,
            "Resent " +
              delivery.ev +
              ". " +
              (failing ? "Your endpoint answered 500 again." : "Delivered with 200."),
          ),
      }));
    return {
      host,
      path: "/" + pathParts.join("/"),
      url: hook.url,
      eventTotal: hook.events.length,
      lastAt: hook.last,
      statusRank: STATUS_RANK[hook.status],
      evCount: hook.events.length + (hook.events.length === 1 ? " event" : " events"),
      ev1: hook.events[0],
      st: STATUS_LABELS[hook.status],
      stCls: "dv-st " + STATUS_CLASSES[hook.status],
      ok: hook.ok.toFixed(1),
      okCls: hook.ok < 95 ? "down" : "",
      last: ctx.ago(hook.last),
      open,
      groupCls: "dv-hg" + (open ? " is-open" : ""),
      toggle: () => ctx.setState({ dvHookOpen: open ? null : hook.id }),
      sec: revealed ? secret : "whsec_••••••••••••",
      secLbl: revealed ? "Hide" : "Reveal",
      toggleSec: () => ctx.setState({ dvSec: { ...(state.dvSec || {}), [hook.id]: !revealed } }),
      copySec: ctx.copy(secret, "Signing Secret Copied"),
      events: hook.events.map((event) => ({ e: event })),
      dels: ctx.sortCells("del", deliveries, DELIVERY_COLUMNS),
      pauseLbl: hook.status === "paused" ? "Resume" : "Pause",
      pause: () => {
        const next = hook.status === "paused" ? "enabled" : "paused";
        ctx.update(
          {
            dvHooks: storedHooks().map((candidate) =>
              candidate.id === hook.id ? { ...candidate, status: next } : candidate,
            ),
          },
          next === "paused" ? "Paused Endpoint" : "Resumed Endpoint",
          host,
          next === "paused"
            ? "Paused. Events queue for 72 hours."
            : "Resumed. Queued events are on their way.",
        );
      },
      test: () => {
        const ping: Delivery = {
          ev: "test.ping",
          code: failing ? 500 : 200,
          att: 1,
          at: Date.now(),
        };
        const sent = state.dvDel || {};
        ctx.update(
          { dvDel: { ...sent, [hook.id]: [ping, ...(sent[hook.id] || [])] } },
          "Sent Test Event",
          host,
          failing ? "Test sent. Your endpoint answered 500." : "Test sent. Delivered with 200.",
        );
      },
      del: ctx.askConfirm({
        kind: "delHook",
        id: hook.id,
        title: "Delete This Endpoint?",
        body: host + " stops getting events right away.",
        cta: "Delete Endpoint",
        danger: true,
      }),
    };
  });
  type HookRow = (typeof rowsAll)[number];

  const table = ctx.sortValues<HookRow>("wh", rowsAll, [
    ["Endpoint", "host", (row) => row.host],
    ["Events", "ev", (row) => row.eventTotal, -1],
    ["Status", "st", (row) => row.statusRank, -1],
    // Every endpoint ranks the same here, so picking this column keeps the current order.
    ["Success, 24h (%)", "ok", () => 0, -1],
    ["Last Delivery", "last", (row) => row.lastAt, -1],
    ["Open", "open", null],
  ]);
  const pager = ctx.paginate("wh", table.rows, 8);

  const initialDraft: HookDraft = { url: "https://", ev: { "order.filled": true } };

  return {
    wh: {
      add: ctx.openSheet("hook", initialDraft as unknown as FormDraft),
      heads: table.heads,
      pager,
      rows: pager.rows,
      none: rowsAll.length === 0,
    },
    hf: ctx.state.dvSheet === "hook" ? buildHookForm(ctx) : null,
  };
}

function buildHookForm(ctx: DevContext) {
  const draftOf = (form: FormDraft | null | undefined) => (form || {}) as unknown as HookDraft;
  const patchDraft = (change: (draft: HookDraft) => HookDraft) =>
    ctx.setState({ dvF: change(draftOf(ctx.latest().dvF)) as unknown as FormDraft });

  const draft = draftOf(ctx.form);
  const picked = draft.ev || {};
  const url = String(draft.url || "");
  const urlValid = /^https:\/\/[^\s/]+\.[^\s]+/.test(url);
  const urlWrong = url.length > 8 && !urlValid;
  const pickedEvents = Object.keys(picked).filter((event) => picked[event]);
  const blocked = !urlValid || pickedEvents.length === 0;

  return {
    url,
    onUrl: ctx.bindField("url"),
    err: urlWrong ? "Use an https URL." : "",
    hasErr: urlWrong,
    nEv: pickedEvents.length + " selected",
    groups: EVENT_GROUPS.map(([title, events]) => ({
      title,
      evs: events.map((event) => {
        const on = !!picked[event];
        return {
          e: event,
          on,
          cls: "dv-ev" + (on ? " is-on" : ""),
          pressed: on ? ("true" as const) : ("false" as const),
          pick: () =>
            patchDraft((current) => ({
              ...current,
              ev: { ...(current.ev || {}), [event]: !(current.ev || {})[event] },
            })),
        };
      }),
    })),
    all: () =>
      patchDraft((current) => ({
        ...current,
        ev: Object.fromEntries(
          EVENT_GROUPS.flatMap(([, events]) => events).map((event) => [event, true]),
        ),
      })),
    ctaDis: blocked,
    submit: () => {
      if (blocked) {
        return;
      }
      const hook: WebhookEndpoint = {
        id: "h" + Date.now(),
        env: ctx.env,
        url,
        events: pickedEvents,
        status: "enabled",
        ok: 100,
        last: Date.now(),
        sec: hashString(url).toString(36).slice(0, 6),
      };
      ctx.update(
        {
          dvHooks: [...(ctx.state.dvHooks || ctx.seeds.hooks), hook],
          dvSheet: null,
          dvF: null,
          dvHookOpen: hook.id,
        },
        "Added Endpoint",
        url,
        "Endpoint added. Copy its signing secret to verify events.",
      );
    },
  };
}
