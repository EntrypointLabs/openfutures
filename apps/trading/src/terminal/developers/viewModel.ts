import { buildAuth } from "@/terminal/developers/auth";
import { buildConfirm } from "@/terminal/developers/confirm";
import { createDevContext, type DevDeps } from "@/terminal/developers/context";
import { buildConsolePages } from "@/terminal/developers/pages";
import { buildShell } from "@/terminal/developers/shell";
import type { SheetId } from "@/terminal/developers/state";

/**
 * View model of the developer portal ("UltraFinance"): the signed-out auth flow, the console
 * shell and one sub-model per console page. Becomes `vm.dev`.
 */
export function buildDevelopersViewModel(deps: DevDeps) {
  const ctx = createDevContext(deps);
  const authed = !!ctx.state.dvAuthed;
  const sheet: SheetId | null = ctx.state.dvSheet || null;
  const pages = buildConsolePages(ctx);
  return {
    ...buildShell(ctx),
    authed,
    noAuth: !authed,
    au: buildAuth(ctx),
    ...pages,
    title: ctx.header.title,
    help: ctx.header.help,
    cf: buildConfirm(ctx),
    sheet,
    sheetOpen: !!sheet,
    close: ctx.closeSheet,
    /** Column heads of the tables sorted with `ctx.sortCells`, by table id. */
    _h: ctx.tableHeads,
  };
}

export type DevelopersViewModel = ReturnType<typeof buildDevelopersViewModel>;
