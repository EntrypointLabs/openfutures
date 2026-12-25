import { useEffect, useEffectEvent } from "react";
import { useIsMobile, usePredict } from "@/predict/hooks";
import { setActive, ui } from "@/predict/store";
import type { TerminalViewModel } from "@/terminal/types";
import { Search } from "./overlays/Search";
import { ShareSheet } from "./overlays/ShareSheet";
import { SortSheet } from "./overlays/SortSheet";
import { TicketOverlay } from "./overlays/TicketOverlay";
import { Toasts } from "./overlays/Toasts";

/** Holds the predictions overlays, which sit above every page of the app. */
export function PredictLayer({ vm }: { vm: TerminalViewModel }) {
  usePredict("overlay");
  const mobile = useIsMobile();
  const active = vm.screen === "predict";
  const { searchOpen, closeSearch } = vm.predict;

  // Leaving the predictions pages closes their search; it can be reopened from any page.
  const syncActive = useEffectEvent((isActive: boolean) => {
    setActive(isActive);
    if (!isActive) {
      closeSearch();
    }
  });
  useEffect(() => {
    syncActive(active);
  }, [active]);

  return (
    <div id="pm-layer" className="pm-layer">
      {ui.sortSheet ? <SortSheet /> : null}
      {ui.ticket ? (
        <TicketOverlay
          key={ui.ticket.key + (mobile ? "m" : "d")}
          target={ui.ticket}
          sheet={mobile}
        />
      ) : null}
      {ui.share ? <ShareSheet key={ui.share.key} target={ui.share} /> : null}
      {searchOpen ? (
        <Search
          host={vm.predict}
          hostData={vm.predict.hostSearch}
          predictionsFirst={active}
          onClose={closeSearch}
        />
      ) : null}
      <Toasts toasts={ui.toasts} />
    </div>
  );
}
