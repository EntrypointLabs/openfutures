import { DAY_MS } from "@openfutures/core";
import type { DevContext } from "@/terminal/developers/context";
import { formatDay } from "@/terminal/developers/format";
import type { DevelopersState } from "@/terminal/developers/state";

type DocId = NonNullable<DevelopersState["auDoc"]>;

const DOCS: Record<DocId, { title: string; rows: [term: string, text: string][]; note: string }> = {
  terms: {
    title: "Terms of Service",
    rows: [
      ["Who It Covers", "Your company and everyone you invite to it."],
      ["Your Users", "You stay responsible for KYC, eligibility and the policies you set."],
      ["Funds", "Held with venues and custodians; UltraFinance routes and never lends them."],
      ["Fees", "A share of trading fees, shown on Treasury before any sweep."],
      ["Ending", "Leave any time. Open positions close first and balances return to you."],
    ],
    note: "Version 3, in force since 1 September 2026.",
  },
  privacy: {
    title: "Privacy",
    rows: [
      ["What We Keep", "Account details, API logs for 90 days and audit entries for 7 years."],
      ["Your Users", "You are the controller. We process their data only to route and settle."],
      ["Where", "EU and US regions. You pick one when you go live."],
      ["Sharing", "Venues see the order, never the person behind it."],
      ["Requests", "Export or delete from Settings, or write to privacy@openfutures.xyz."],
    ],
    note: "Updated 1 September 2026.",
  },
  status: { title: "Status", rows: [], note: "" },
};

const STATUS_RANGES: [id: NonNullable<DevelopersState["auStRange"]>, days: number][] = [
  ["7d", 7],
  ["30d", 30],
  ["90d", 90],
];
/** The status page is a fixed snapshot ending on this day. */
const STATUS_TODAY = Date.UTC(2026, 10, 24);
const SERVICES = ["API", "Order Routing", "WebSocket stream", "Webhooks", "Console"];
/** Per service: days ago the incident started, how many days it lasted, what happened. */
const INCIDENTS: Record<string, [daysAgo: number, days: number, summary: string][]> = {
  "Order Routing": [[46, 2, "Degraded, slower fills on one venue"]],
  "WebSocket stream": [[17, 1, "Partial Outage, 42 Minutes"]],
  Webhooks: [[62, 1, "Degraded, retries delayed"]],
};

function buildStatus(ctx: DevContext) {
  const selected = ctx.state.auStRange || "90d";
  const days = (STATUS_RANGES.find((range) => range[0] === selected) || STATUS_RANGES[2])[1];
  let worstDowntime = 0;
  const rows = SERVICES.map((service) => {
    const incidents = INCIDENTS[service] || [];
    let downtime = 0;
    const bars: { cls: string; tip: string }[] = [];
    for (let daysAgo = days - 1; daysAgo >= 0; daysAgo--) {
      const incident = incidents.find(
        ([start, length]) => daysAgo >= start && daysAgo < start + length,
      );
      const isOutage = !!incident && incident[2].indexOf("Partial") === 0;
      if (incident) {
        downtime += isOutage ? 1 : 0.2;
      }
      bars.push({
        cls: "au-sb is-" + (incident ? (isOutage ? "down" : "warn") : "ok"),
        tip:
          formatDay(STATUS_TODAY - daysAgo * DAY_MS) +
          (incident ? ", " + incident[2] : ", no downtime"),
      });
    }
    worstDowntime = Math.max(worstDowntime, downtime);
    return {
      name: service,
      status: "Operational",
      cls: "dv-st active",
      bars,
      up: (100 - (downtime / days) * 100).toFixed(2),
      alt:
        service +
        ", " +
        (downtime ? "one incident" : "no incidents") +
        " in the last " +
        days +
        " days.",
    };
  });
  return {
    st: {
      ranges: STATUS_RANGES.map(([id, length]) => {
        const isSelected = id === selected;
        return {
          label: length + " days",
          cls: "dv-env-o" + (isSelected ? " is-on" : ""),
          on: isSelected ? ("true" as const) : ("false" as const),
          pick: () => ctx.setState({ auStRange: id }),
        };
      }),
      from: formatDay(STATUS_TODAY - (days - 1) * DAY_MS),
      rows,
      all: "All Systems Operational",
      allCls: "au-st-all up",
    },
    note: worstDowntime
      ? "Last incident " +
        formatDay(STATUS_TODAY - 17 * DAY_MS) +
        ", a 42 minute partial outage on the WebSocket stream. Bars show one day each; hover for that day."
      : "No incidents in the last " + days + " days. Bars show one day each; hover for that day.",
  };
}

/** The Terms, Privacy and Status panels opened from the auth footer. */
export function buildAuthDocs(ctx: DevContext) {
  const docId = ctx.state.auDoc || null;
  const doc = docId ? DOCS[docId] : null;
  const status = docId === "status" ? buildStatus(ctx) : null;
  const open = (id: DocId | null) => () => ctx.setState({ auDoc: id });
  return {
    docOpen: !!doc,
    docTitle: doc ? doc.title : "",
    docIsStatus: !!status,
    docIsText: !!doc && !status,
    docRows: doc ? doc.rows.map(([term, text]) => ({ k: term, v: text, cls: "" })) : [],
    docNote: status ? status.note : doc ? doc.note : "",
    st: status ? status.st : null,
    docTerms: open("terms"),
    docPrivacy: open("privacy"),
    docStatus: open("status"),
    docClose: open(null),
  };
}
