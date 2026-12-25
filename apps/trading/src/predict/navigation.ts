import { enterBrowse } from "./browse";
import { emit, findMarket, ui } from "./store";
import type { EventParams, PredictRoute } from "./types";

/** What the predictions pages need from the app shell: a way to change the URL. */
export interface PredictHost {
  /** Shows the market with this id, or the browse page for `null`. */
  open: (marketId: string | null) => void;
}

const BROWSE_HOME: PredictRoute = { name: "browse", params: { cat: "all" } };
const history: PredictRoute[] = [];
const scrollMemory: Record<string, number> = {};
let pageElement: HTMLElement | null = null;
let pendingScroll: number | null = null;

export function isMobileViewport() {
  return window.matchMedia("(max-width:767px)").matches;
}

export function setPageElement(element: HTMLElement | null) {
  pageElement = element;
}

/** Phones scroll the document; larger screens scroll the page element. */
export function pageScroller(): Element | null {
  return isMobileViewport() ? document.scrollingElement || document.documentElement : pageElement;
}

function rememberScroll() {
  const scroller = pageScroller();
  if (scroller) {
    scrollMemory[ui.route.name] = scroller.scrollTop;
  }
}

function show(route: PredictRoute, scrollTop: number) {
  ui.route = route;
  ui.routeKey++;
  if (route.name === "browse") {
    enterBrowse(route.params.cat);
  }
  pendingScroll = scrollTop;
  emit("route");
}

function marketIdOf(route: PredictRoute) {
  return route.name === "event" ? route.params.id : null;
}

export function goTo(
  host: PredictHost,
  route: PredictRoute,
  options: { replace?: boolean; keepScroll?: boolean } = {},
) {
  rememberScroll();
  if (!options.replace) {
    history.push(ui.route);
  }
  show(route, options.keepScroll ? scrollMemory[route.name] || 0 : 0);
  host.open(marketIdOf(route));
}

export function openMarket(host: PredictHost, id: string, extra?: Omit<EventParams, "id">) {
  goTo(host, { name: "event", params: { id, ...extra } });
}

export function goBack(host: PredictHost) {
  const previous = history.pop() || BROWSE_HOME;
  show(previous, scrollMemory[previous.name] || 0);
  host.open(marketIdOf(previous));
}

/** The Predictions tab was chosen while a market is open: go to the first browse page. */
export function leaveMarket() {
  if (ui.route.name === "browse") {
    return;
  }
  rememberScroll();
  history.push(ui.route);
  show(BROWSE_HOME, 0);
}

/** Follows a URL change that did not come from the pages themselves, such as Back or a link. */
export function syncRouteWithUrl(marketId: string | null) {
  if (marketIdOf(ui.route) === marketId) {
    return;
  }
  rememberScroll();
  if (marketId === null) {
    const previous = history[history.length - 1];
    if (previous?.name === "browse") {
      history.pop();
      show(previous, scrollMemory.browse || 0);
    } else {
      show(BROWSE_HOME, 0);
    }
    return;
  }
  history.push(ui.route);
  show({ name: "event", params: { id: marketId } }, 0);
}

/** Scroll offset to apply after the route that was just shown has rendered, if any. */
export function takePendingScroll() {
  const scrollTop = pendingScroll;
  pendingScroll = null;
  return scrollTop;
}

export function currentMarket() {
  return ui.route.name === "event" ? findMarket(ui.route.params.id) : null;
}
