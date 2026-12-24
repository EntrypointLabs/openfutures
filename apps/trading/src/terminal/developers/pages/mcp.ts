import type { DevEnv } from "@/data/developers";
import { agentDirectory } from "@/terminal/developers/agentData";
import type { DevContext } from "@/terminal/developers/context";
import { formatInt } from "@/terminal/developers/format";
import { highlightCode } from "@/terminal/developers/highlight";

const SERVER_URL = "https://mcp.ultrafinance.xyz/mcp";

const CLIENTS = [
  ["claude", "Claude"],
  ["code", "Claude Code"],
  ["cursor", "Cursor"],
  ["custom", "Custom Agent"],
] as const;
type ClientId = (typeof CLIENTS)[number][0];

const TOOLS: [name: string, description: string, access: string][] = [
  ["get_balances", "Balances Across Venues and the Treasury", "Read"],
  ["get_positions", "Open Positions and Orders", "Read"],
  ["get_markets", "Markets, prices and funding", "Read"],
  ["quote", "Price and route for an order before placing it", "Read"],
  ["get_allowance", "What the agent has left today and when it resets", "Read"],
  ["get_approval", "Status of a Parked Request", "Read"],
  ["place_order", "Place an Order Within the Allowance", "Metered"],
  ["cancel_order", "Cancel an Open Order", "Write"],
  ["close_position", "Close a Position", "Metered"],
  ["transfer", "Move Funds Between Your Own Venue Accounts", "Metered"],
  ["sweep_fees", "Move Fee Balances to the Treasury Wallet", "Metered"],
];

const LIMIT_RESPONSE = `{
  "error": "approval_required",
  "reason": "per_day_exceeded",
  "requested": "45000",
  "remaining": "38750",
  "approval_id": "apr_7Qx2Lm",
  "status": "pending",
  "expires_at": "2026-11-25T08:12:00Z"
}`;

function setupSnippets(env: DevEnv, keyLast4: string): Record<ClientId, string> {
  return {
    claude: `Settings > Connectors > Add custom connector

Name  UltraFinance
URL   ${SERVER_URL}

Sign in, then pick the agent this connection acts as.`,
    code: `claude mcp add --transport http openfutures ${SERVER_URL} \\
  --header "Authorization: Bearer $OPENFUTURES_AGENT_KEY"`,
    cursor: `{
  "mcpServers": {
    "openfutures": {
      "url": "${SERVER_URL}",
      "headers": {
        "Authorization": "Bearer \${env:OPENFUTURES_AGENT_KEY}"
      }
    }
  }
}`,
    custom: `curl ${SERVER_URL} \\
  -H "Authorization: Bearer ofa_${env}_••••${keyLast4}" \\
  -H "Content-Type: application/json" \\
  -H "Accept: application/json, text/event-stream" \\
  -d '{
    "jsonrpc": "2.0",
    "id": 1,
    "method": "tools/call",
    "params": { "name": "get_allowance", "arguments": {} }
  }'`,
  };
}

const isEnabled = (tools: Record<string, boolean>, name: string) => tools[name] !== false;

/** The MCP server: connection details, per-client setup, tools and sessions. */
export function buildMcpPage(ctx: DevContext) {
  const directory = agentDirectory(ctx);
  const { state, latest } = directory;
  const { env } = ctx;

  const exampleKey = directory.keysOf("ag1").find((key) => key.env === env);
  const snippets = setupSnippets(env, exampleKey ? exampleKey.last4 : "a1b2");
  const client: ClientId = CLIENTS.some(([id]) => id === state.dvMcpLang)
    ? (state.dvMcpLang as ClientId)
    : "claude";

  const savedTools = state.dvMcpTools || {};
  const editing = !!state.dvMcpEdit;
  const draftTools = state.dvMcpD || {};
  const dirty =
    editing && TOOLS.some(([name]) => isEnabled(draftTools, name) !== isEnabled(savedTools, name));

  const connected = directory.sessions.filter(
    (session) => directory.statusOf(directory.byId[session.agent] || { st: "active" }) === "active",
  );
  const ses = ctx.sortCells(
    "mses",
    connected.map((session) => {
      const agentName = directory.byId[session.agent]?.name;
      return {
        agent: agentName ?? session.agent,
        client: session.client,
        since: ctx.ago(session.since),
        calls: formatInt(session.calls),
        last: ctx.ago(session.last),
        drop: () =>
          ctx.update(
            {
              dvMcpSes: directory
                .storedSessions()
                .filter((candidate) => candidate.id !== session.id),
            },
            "Disconnected MCP Session",
            agentName + ", " + session.client,
            "Disconnected.",
          ),
      };
    }),
    [
      ["Agent", "agent"],
      ["Client", "client"],
      ["Connected", "since", -1],
      ["Calls Today", "calls", -1],
      ["Last Call", "last", -1],
      ["Actions", null],
    ],
  );

  const mcp = {
    url: SERVER_URL,
    copyUrl: ctx.copy(SERVER_URL, "Server URL Copied"),
    langs: CLIENTS.map(([id, label]) => {
      const selected = client === id;
      return {
        label,
        cls: "dv-cg-tab" + (selected ? " is-on" : ""),
        pressed: selected ? ("true" as const) : ("false" as const),
        pick: () => ctx.setState({ dvMcpLang: id }),
      };
    }),
    lines: highlightCode(snippets[client], client === "cursor" ? "json" : "curl"),
    copy: ctx.copy(snippets[client], "Copied"),
    e: {
      on: editing,
      view: !editing,
      dis: directory.editLocked && !editing,
      cls: "dv-card dv-tcard" + (editing ? " is-editing" : ""),
      saveDis: !dirty,
      edit: () => ctx.setState({ dvMcpEdit: true, dvMcpD: { ...savedTools } }),
      cancel: () => ctx.setState({ dvMcpEdit: false, dvMcpD: null }),
      save: () => {
        if (!dirty) {
          return;
        }
        const off = TOOLS.filter(([name]) => !isEnabled(draftTools, name)).map(([name]) => name);
        ctx.update(
          { dvMcpTools: { ...draftTools }, dvMcpEdit: false, dvMcpD: null },
          "Updated MCP Tools",
          off.length ? off.join(", ") + " off" : "All Tools On",
          "Tools saved. Connected clients see the change on their next call.",
        );
      },
    },
    tools: TOOLS.map(([name, desc, access]) => {
      const enabled = isEnabled(editing ? draftTools : savedTools, name);
      return {
        name,
        desc,
        access,
        txt: enabled ? "On" : "Off",
        txtCls: "dv-val" + (enabled ? "" : " dv-muted"),
        sw: ctx.switchState(enabled),
        toggle: () => {
          const draft = { ...(latest().dvMcpD || {}) };
          draft[name] = !isEnabled(draft, name);
          ctx.setState({ dvMcpD: draft });
        },
      };
    }),
    errLines: highlightCode(LIMIT_RESPONSE, "json"),
    copyErr: ctx.copy(LIMIT_RESPONSE, "Copied"),
    hasSes: connected.length > 0,
    noSes: connected.length === 0,
    ses,
  };

  return { mcp };
}
