import type { DevContext } from "@/terminal/developers/context";
import type { StatePatch } from "@/terminal/developers/state";

/**
 * The confirm sheet. Pages open it with `ctx.askConfirm` and register what each `kind` does
 * with `ctx.onConfirm`; dangerous actions in the live environment need the app name typed first.
 */
export function buildConfirm(ctx: DevContext) {
  const request = ctx.state.dvSheet === "confirm" ? ctx.state.dvConfirm || null : null;
  const needsTyping = !!request?.danger && (ctx.isLive || !!request.always);
  const typedMatches = ctx.formText("typed").trim() === ctx.appName;
  const blocked = needsTyping && !typedMatches;
  return {
    open: !!request,
    title: request?.title || "",
    body: request?.body || "",
    cta: request?.cta || "",
    ctaCls: request?.danger ? "btn dv-danger-solid" : "btn btn-primary",
    needType: needsTyping,
    typeHint: "Type " + ctx.appName + " to confirm",
    typed: ctx.formText("typed"),
    onTyped: ctx.bindField("typed"),
    ctaDis: blocked,
    go: () => {
      if (!request || blocked) {
        return;
      }
      const closing: StatePatch = { dvSheet: null, dvF: null, dvConfirm: null };
      ctx.confirmHandlers.find((handler) => handler.matches(request.kind))?.run(request, closing);
    },
  };
}
