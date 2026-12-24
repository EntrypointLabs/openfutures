import { AgentSheet } from "@/components/developers/sheets/AgentSheet";
import { ConfirmSheet } from "@/components/developers/sheets/ConfirmSheet";
import { HookSheet } from "@/components/developers/sheets/HookSheet";
import { InviteSheet } from "@/components/developers/sheets/InviteSheet";
import { KeySheet, KeyShownSheet } from "@/components/developers/sheets/KeySheet";
import { UserSheet } from "@/components/developers/sheets/UserSheet";
import { WithdrawSheet } from "@/components/developers/sheets/WithdrawSheet";
import type { DevelopersViewModel } from "@/terminal/developers/viewModel";

/** The console's one sheet (a dialog on desktop, a bottom sheet on phones) and its scrim. */
export function SheetHost({ dev }: { dev: DevelopersViewModel }) {
  return (
    <>
      <button type="button" className="dv-scrim" aria-label="Close" onClick={dev.close} />
      <div className="dv-sheet" role="dialog" aria-modal="true" aria-label={dev.title}>
        <span className="grab" aria-hidden="true" />
        {dev.sheet === "key" && dev.kf ? <KeySheet dev={dev} form={dev.kf} /> : null}
        {dev.sheet === "keyShow" && dev.ks ? <KeyShownSheet dev={dev} shown={dev.ks} /> : null}
        {dev.sheet === "hook" ? <HookSheet dev={dev} /> : null}
        {dev.sheet === "invite" ? <InviteSheet dev={dev} /> : null}
        {dev.sheet === "user" ? <UserSheet dev={dev} /> : null}
        {dev.sheet === "withdraw" ? <WithdrawSheet dev={dev} /> : null}
        {dev.sheet === "agent" ? <AgentSheet dev={dev} /> : null}
        {dev.sheet === "confirm" ? <ConfirmSheet dev={dev} /> : null}
      </div>
    </>
  );
}
