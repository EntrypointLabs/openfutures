import type { PageId } from "@/data/developers";
import { agentsPage } from "@/components/developers/pages/AgentsPage";
import { analyticsPage } from "@/components/developers/pages/AnalyticsPage";
import { copyPage } from "@/components/developers/pages/CopyPage";
import { keysPage } from "@/components/developers/pages/KeysPage";
import { kitsPage } from "@/components/developers/pages/KitsPage";
import { logsPage } from "@/components/developers/pages/LogsPage";
import { marketsPage } from "@/components/developers/pages/MarketsPage";
import { mcpPage } from "@/components/developers/pages/McpPage";
import { overviewPage } from "@/components/developers/pages/OverviewPage";
import { policiesPage } from "@/components/developers/pages/PoliciesPage";
import { securityPage } from "@/components/developers/pages/SecurityPage";
import { settingsPage } from "@/components/developers/pages/SettingsPage";
import { teamPage } from "@/components/developers/pages/TeamPage";
import { treasuryPage } from "@/components/developers/pages/TreasuryPage";
import { usersPage } from "@/components/developers/pages/UsersPage";
import { webhooksPage } from "@/components/developers/pages/WebhooksPage";
import type { ConsolePage } from "@/components/developers/pages/types";

export const CONSOLE_PAGES: Record<PageId, ConsolePage> = {
  overview: overviewPage,
  analytics: analyticsPage,
  markets: marketsPage,
  users: usersPage,
  treasury: treasuryPage,
  policies: policiesPage,
  copy: copyPage,
  kits: kitsPage,
  agents: agentsPage,
  mcp: mcpPage,
  keys: keysPage,
  webhooks: webhooksPage,
  logs: logsPage,
  team: teamPage,
  security: securityPage,
  settings: settingsPage,
};
