import type { DevContext } from "@/terminal/developers/context";
import { buildAgentsPage } from "@/terminal/developers/pages/agents";
import { buildAnalyticsPage } from "@/terminal/developers/pages/analytics";
import { buildCopyPage } from "@/terminal/developers/pages/copy";
import { buildKeysPage } from "@/terminal/developers/pages/keys";
import { buildKitsPage } from "@/terminal/developers/pages/kits";
import { buildLogsPage } from "@/terminal/developers/pages/logs";
import { buildMarketsPage } from "@/terminal/developers/pages/markets";
import { buildMcpPage } from "@/terminal/developers/pages/mcp";
import { buildOverviewPage } from "@/terminal/developers/pages/overview";
import { buildPoliciesPage } from "@/terminal/developers/pages/policies";
import { buildSecurityPage } from "@/terminal/developers/pages/security";
import { buildSettingsPage } from "@/terminal/developers/pages/settings";
import { buildTeamPage } from "@/terminal/developers/pages/team";
import { buildTreasuryPage } from "@/terminal/developers/pages/treasury";
import { buildUsersPage } from "@/terminal/developers/pages/users";
import { buildWebhooksPage } from "@/terminal/developers/pages/webhooks";

/**
 * Every console page's view model, merged. Each builder returns the top-level `vm.dev` keys it
 * owns (its page, plus any sheet the page opens), so a page is free to add keys without
 * touching another page's file.
 */
export function buildConsolePages(ctx: DevContext) {
  return {
    ...buildOverviewPage(ctx),
    ...buildAnalyticsPage(ctx),
    ...buildMarketsPage(ctx),
    ...buildUsersPage(ctx),
    ...buildTreasuryPage(ctx),
    ...buildPoliciesPage(ctx),
    ...buildCopyPage(ctx),
    ...buildKitsPage(ctx),
    ...buildAgentsPage(ctx),
    ...buildMcpPage(ctx),
    ...buildKeysPage(ctx),
    ...buildWebhooksPage(ctx),
    ...buildLogsPage(ctx),
    ...buildTeamPage(ctx),
    ...buildSecurityPage(ctx),
    ...buildSettingsPage(ctx),
  };
}
