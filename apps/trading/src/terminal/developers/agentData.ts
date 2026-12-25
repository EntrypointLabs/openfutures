import { DAY_MS, hashString } from "@openfutures/core";
import { HOUR_MS, MINUTE_MS, type DevEnv } from "@/data/developers";
import type { DevContext } from "@/terminal/developers/context";

export type AgentAccess = "api" | "mcp" | "both";
export type AgentStatus = "active" | "paused" | "revoked";

export interface AgentAllowance {
  perAction: number;
  perDay: number;
  /** Max leverage; 0 for an agent that does not trade. */
  lev: number;
  markets: string;
  dests: string;
  exp: number;
}

export interface Agent {
  id: string;
  name: string;
  purpose: string;
  sponsor: string;
  access: AgentAccess;
  st: AgentStatus;
  created: number;
  last: number | null;
  /** USD used today. */
  used: number;
  al: AgentAllowance;
}

export interface AgentKey {
  id: string;
  env: DevEnv;
  last4: string;
  created: number;
  used: number | null;
  exp: number;
}

export interface AgentActivity {
  id: string;
  agent: string;
  env: DevEnv;
  at: number;
  ch: string;
  action: string;
  detail: string;
  amt?: number | null;
  dec: string;
}

export interface McpSession {
  id: string;
  agent: string;
  client: string;
  since: number;
  calls: number;
  last: number;
}

export type AgentSection = "det" | "al";

/** State owned by the Agents and MCP Server pages. */
export interface AgentsState {
  dvAgents?: Agent[];
  /** Id of the agent whose detail view is open. */
  dvAgent?: string | null;
  dvAgEdit?: AgentSection | null;
  /** Draft of the section being edited. */
  dvAgD?: Record<string, string> | null;
  dvAgKeys?: Record<string, AgentKey[]>;
  dvAgAct?: AgentActivity[];
  dvAgPausedAll?: boolean;

  dvMcpSes?: McpSession[];
  dvMcpLang?: string;
  /** Tools switched off are stored as `false`; anything else is on. */
  dvMcpTools?: Record<string, boolean>;
  dvMcpEdit?: boolean;
  dvMcpD?: Record<string, boolean> | null;

  /** Edit modes of other pages; only one section of the console is edited at a time. */
  dvEdit?: unknown;
  dvPolEdit?: unknown;
  dvSecEdit?: unknown;
}

function seedAgents(now: number): Agent[] {
  return [
    {
      id: "ag1",
      name: "Treasury Rebalancer",
      purpose: "Rebalancing",
      sponsor: "tunde.fin",
      access: "mcp",
      st: "active",
      created: now - 41 * DAY_MS,
      last: now - 4 * MINUTE_MS,
      used: 61250,
      al: {
        perAction: 25e3,
        perDay: 1e5,
        lev: 0,
        markets: "None",
        dests: "Own Venue Accounts",
        exp: now + 58 * DAY_MS,
      },
    },
    {
      id: "ag2",
      name: "Fee Sweeper",
      purpose: "Fee Sweeps",
      sponsor: "mira.ops",
      access: "api",
      st: "active",
      created: now - 63 * DAY_MS,
      last: now - 5 * HOUR_MS,
      used: 31250,
      al: {
        perAction: 5e4,
        perDay: 5e4,
        lev: 0,
        markets: "None",
        dests: "Treasury Wallet",
        exp: now + 31 * DAY_MS,
      },
    },
    {
      id: "ag3",
      name: "BTC hedger",
      purpose: "Hedging",
      sponsor: "kai.trades",
      access: "both",
      st: "active",
      created: now - 22 * DAY_MS,
      last: now - MINUTE_MS,
      used: 142800,
      al: {
        perAction: 2e4,
        perDay: 25e4,
        lev: 3,
        markets: "BTC-PERP, ETH-PERP",
        dests: "None",
        exp: now + 68 * DAY_MS,
      },
    },
    {
      id: "ag4",
      name: "Research Analyst",
      purpose: "Research",
      sponsor: "leo.dev",
      access: "mcp",
      st: "active",
      created: now - 9 * DAY_MS,
      last: now - 12 * MINUTE_MS,
      used: 0,
      al: {
        perAction: 0,
        perDay: 0,
        lev: 0,
        markets: "None",
        dests: "None",
        exp: now + 81 * DAY_MS,
      },
    },
    {
      id: "ag5",
      name: "Support Triage",
      purpose: "Ops",
      sponsor: "sana.support",
      access: "mcp",
      st: "paused",
      created: now - 30 * DAY_MS,
      last: now - 2 * DAY_MS,
      used: 0,
      al: {
        perAction: 0,
        perDay: 0,
        lev: 0,
        markets: "None",
        dests: "None",
        exp: now + 14 * DAY_MS,
      },
    },
  ];
}

function seedMcpSessions(now: number): McpSession[] {
  return [
    {
      id: "ms1",
      agent: "ag1",
      client: "Claude",
      since: now - 6 * HOUR_MS,
      calls: 214,
      last: now - 4 * MINUTE_MS,
    },
    {
      id: "ms2",
      agent: "ag3",
      client: "Custom Agent",
      since: now - 26 * HOUR_MS,
      calls: 1843,
      last: now - MINUTE_MS,
    },
    {
      id: "ms3",
      agent: "ag4",
      client: "Cursor",
      since: now - 3 * HOUR_MS,
      calls: 57,
      last: now - 12 * MINUTE_MS,
    },
  ];
}

/** The agents, their keys and their MCP sessions, as the Agents and MCP Server pages both see them. */
export function agentDirectory(ctx: DevContext) {
  const state = ctx.stateOf<AgentsState>();
  const latest = () => ctx.latestOf<AgentsState>();
  const seededAgents = seedAgents(ctx.minuteNow);
  const seededSessions = seedMcpSessions(ctx.minuteNow);

  const agents = state.dvAgents || seededAgents;
  const allPaused = !!state.dvAgPausedAll;
  const byId: Record<string, Agent> = {};
  agents.forEach((agent) => {
    byId[agent.id] = agent;
  });
  const storedAgents = () => latest().dvAgents || seededAgents;

  return {
    state,
    latest,
    agents,
    byId,
    allPaused,
    storedAgents,
    /** An agent's effective status: pausing every agent overrides all but a revocation. */
    statusOf(agent: Pick<Agent, "st">): AgentStatus {
      return agent.st === "revoked"
        ? "revoked"
        : agent.st === "paused" || allPaused
          ? "paused"
          : "active";
    },
    sessions: state.dvMcpSes || seededSessions,
    storedSessions: () => latest().dvMcpSes || seededSessions,
    /** An agent's keys in both environments; until one is created or revoked it has one per environment. */
    keysOf(agentId: string): AgentKey[] {
      const stored = (latest().dvAgKeys || {})[agentId];
      if (stored) {
        return stored;
      }
      const agent = storedAgents().find((candidate) => candidate.id === agentId);
      return (["test", "live"] as const).map((env) => ({
        id: agentId + "-" + env,
        env,
        last4: hashString(agentId + env)
          .toString(16)
          .slice(-4),
        created: agent?.created || ctx.minuteNow,
        used: agent?.last || null,
        exp: agent?.al?.exp || ctx.minuteNow + 90 * DAY_MS,
      }));
    },
    /** True while any section of the console is being edited. */
    editLocked:
      !!state.dvAgEdit ||
      !!state.dvEdit ||
      !!state.dvPolEdit ||
      !!state.dvSecEdit ||
      !!state.dvMcpEdit,
  };
}

export type AgentDirectory = ReturnType<typeof agentDirectory>;
