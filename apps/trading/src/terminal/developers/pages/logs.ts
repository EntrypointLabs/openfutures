import { hashString, seededRandom } from "@openfutures/core";
import { HOUR_MS, MINUTE_MS } from "@/data/developers";
import { faceAvatar } from "@/lib/faceAvatar";
import type { DevContext } from "@/terminal/developers/context";
import { formatDayTime } from "@/terminal/developers/format";

type LogTab = "req" | "aud";

interface LogsState {
  dvLogTab?: LogTab;
  /** Show only requests that failed. */
  dvLogErr?: boolean;
}

interface ApiRequest {
  m: string;
  p: string;
  code: number;
  key: string;
  ms: number;
  at: number;
}

const ENDPOINTS: [method: string, path: string][] = [
  ["POST", "/v1/orders"],
  ["GET", "/v1/markets"],
  ["GET", "/v1/users/{id}"],
  ["POST", "/v1/users"],
  ["GET", "/v1/positions"],
  ["POST", "/v1/withdrawals"],
  ["DELETE", "/v1/orders/{id}"],
  ["GET", "/v1/treasury/balances"],
];
const ERROR_CODES = [400, 401, 422, 429, 500];
const KEY_NAMES = ["Secret Key", "Order Router", "KYC worker", "Publishable Key"];
const REQUEST_COUNT = 40;
const PAGE_SIZE = 12;

const TABS: [id: LogTab, label: string][] = [
  ["req", "Requests"],
  ["aud", "Audit Trail"],
];

/** Earlier console activity: actor, action, target, hours ago, and whether the actor is an agent. */
function pastAudit(
  appName: string,
): [actor: string, action: string, target: string, hoursAgo: number, agent?: boolean][] {
  return [
    ["BTC hedger", "Placed Order", "Buy 18,000 USD ETH-PERP at 2x on Lighter", 0.4, true],
    ["Treasury Rebalancer", "Requested Rebalance", "45,000 USD to Lighter, over per day", 0.6, true],
    ["Research Analyst", "Called get_markets", "Perps, all venues", 0.9, true],
    ["mira.ops", "Paused Endpoint", "ops.halomarkets.app", 26],
    ["tunde.fin", "Requested Rebalance", "120,000.00 USD to Hyperliquid L1", 27],
    ["kai.trades", "Updated User Policies", appName, 50],
    ["leo.dev", "Created Restricted Key", "Order Router", 290],
    ["kai.trades", "Invited Member", "ivy@halomarkets.app", 216],
    ["mira.ops", "Delisted Market", "DOGE-PERP", 340],
  ];
}

function seededRequests(ctx: DevContext): ApiRequest[] {
  const rng = seededRandom(hashString("dvlog" + ctx.env));
  const errorRate = ctx.isLive ? 0.05 : 0.12;
  const requests: ApiRequest[] = [];
  let at = ctx.minuteNow;
  for (let index = 0; index < REQUEST_COUNT; index++) {
    at -= (2 + rng() * 9) * MINUTE_MS;
    const [method, path] = ENDPOINTS[Math.floor(rng() * ENDPOINTS.length)];
    const code =
      rng() < errorRate
        ? ERROR_CODES[Math.floor(rng() * ERROR_CODES.length)]
        : method === "POST"
          ? 201
          : 200;
    const resourceId =
      (path.indexOf("users") > -1 ? "usr_" : "ord_") +
      hashString("p" + index)
        .toString(36)
        .slice(0, 6);
    requests.push({
      m: method,
      p: path.replace("{id}", resourceId),
      code,
      key: KEY_NAMES[Math.floor(rng() * KEY_NAMES.length)],
      ms: Math.round(18 + Math.pow(rng(), 3) * 420),
      at,
    });
  }
  return requests;
}

/** Logs: API requests and the console's audit trail. */
export function buildLogsPage(ctx: DevContext) {
  const state = ctx.stateOf<LogsState>();
  const tab: LogTab = state.dvLogTab || "req";
  const errorsOnly = !!state.dvLogErr;

  const requests = seededRequests(ctx).filter((request) => !errorsOnly || request.code >= 400);
  const requestTable = ctx.sortValues<ApiRequest>("reqs", requests, [
    ["Time", "at", (request) => request.at, -1],
    ["Method", "m", (request) => request.m],
    ["Path", "p", (request) => request.p],
    ["Status", "code", (request) => request.code, -1],
    ["Key", "key", (request) => request.key],
    ["Latency (ms)", "ms", (request) => request.ms, -1],
  ]);
  const requestPager = ctx.paginate(
    "reqs",
    requestTable.rows.map((request) => ({
      m: request.m,
      mCls: "dv-m m-" + request.m.toLowerCase(),
      p: request.p,
      code: String(request.code),
      codeCls: request.code >= 400 ? "dv-code bad" : "dv-code",
      key: request.key,
      ms: String(request.ms),
      when: formatDayTime(request.at),
    })),
    PAGE_SIZE,
  );

  const auditRow = (actor: string, action: string, target: string, at: number, agent: boolean) => ({
    actor,
    av: faceAvatar(actor),
    person: !agent,
    isAgent: agent,
    action,
    target,
    at,
    when: formatDayTime(at),
  });
  const auditRows = [
    ...(state.dvAudit || [])
      .filter((entry) => entry.env === ctx.env)
      .map((entry) => auditRow(entry.actor, entry.action, entry.target, entry.at, false)),
    ...pastAudit(ctx.appName).map(([actor, action, target, hoursAgo, agent]) =>
      auditRow(actor, action, target, ctx.minuteNow - hoursAgo * HOUR_MS, !!agent),
    ),
  ];
  type AuditRow = (typeof auditRows)[number];
  const auditTable = ctx.sortValues<AuditRow>("audit", auditRows, [
    ["Time", "when", (row) => row.at || 0, -1],
    ["Actor", "actor", (row) => row.actor],
    ["Action", "action", (row) => row.action],
    ["Target", "target", (row) => row.target],
  ]);
  const auditPager = ctx.paginate("audit", auditTable.rows, PAGE_SIZE);

  return {
    lg: {
      isReq: tab === "req",
      isAud: tab === "aud",
      rows: requestPager.rows,
      pager: requestPager,
      heads: requestTable.heads,
      aheads: auditTable.heads,
      arows: auditPager.rows,
      apager: auditPager,
      tabs: TABS.map(([id, label]) => {
        const selected = tab === id;
        return {
          label,
          cls: selected ? "is-on" : "",
          pressed: selected ? ("true" as const) : ("false" as const),
          pick: () => ctx.setState({ dvLogTab: id }),
        };
      }),
      err: ctx.switchState(errorsOnly),
      toggleErr: () =>
        ctx.setState({ dvLogErr: !errorsOnly, dvPg: { ...(ctx.latest().dvPg || {}), reqs: 0 } }),
    },
  };
}
