import { useLayoutEffect } from "react";
import { useIsMobile, usePredict } from "@/predict/hooks";
import {
  pageScroller,
  setPageElement,
  syncRouteWithUrl,
  takePendingScroll,
} from "@/predict/navigation";
import { ui } from "@/predict/store";
import type { TerminalViewModel } from "@/terminal/types";
import { BrowsePage } from "./browse/BrowsePage";
import { EventPage } from "./event/EventPage";
import { PredictHostProvider } from "./host";

/** Prediction markets: the browse page, or one market when the URL names it. */
export function PredictPage({ vm }: { vm: TerminalViewModel }) {
  usePredict("route");
  const mobile = useIsMobile();
  // The URL decides which page shows; this catches up after Back, Forward or a pasted link.
  syncRouteWithUrl(vm.predict.market);
  const route = ui.route;
  const routeKey = ui.routeKey;

  useLayoutEffect(() => {
    const scrollTop = takePendingScroll();
    const scroller = pageScroller();
    if (scrollTop !== null && scroller) {
      scroller.scrollTop = scrollTop;
    }
  }, [routeKey]);

  return (
    <section
      className="page page-pm"
      id="pm-root"
      aria-label="Prediction Markets"
      data-view={route.name}
      ref={setPageElement}
    >
      <div className="pm" id="pm-view" data-view={route.name}>
        <PredictHostProvider value={vm.predict}>
          {route.name === "browse" ? (
            <BrowsePage
              key={routeKey + (mobile ? "m" : "d")}
              mobile={mobile}
              onSearch={vm.predict.openSearch}
            />
          ) : (
            <EventPage
              key={routeKey + (mobile ? "m" : "d")}
              params={route.params}
              mobile={mobile}
            />
          )}
        </PredictHostProvider>
      </div>
    </section>
  );
}
