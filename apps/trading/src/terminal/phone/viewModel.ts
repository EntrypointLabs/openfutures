import { formatPrice } from "@openfutures/core";
import { LOGOS } from "@/assets/logos";
import { faceAvatar } from "@/lib/faceAvatar";
import { predictionCounts } from "@/terminal/phone/predictions";
import { TRADERS, defaultWatchedTraders, traderReturn } from "@/terminal/phone/traders";
import type { Terminal } from "@/terminal/Terminal";

const DAY_MS = 86_400_000;

type PositionsView = "pos" | "ord" | "hist";
type Product = "perps" | "spot" | "pred";

interface ListedMarket {
  sym: string;
  name: string;
  price: number;
  chg: number;
  vol: string;
  max: number;
}

interface VenueRef {
  logo: string;
  name: string;
  mul: number;
}

export interface PhoneViewModelInput {
  terminal: Terminal;
  state: Record<string, any>;
  isSpot: boolean;
  isMobile: boolean;
  markets: ListedMarket[];
  positionCount: number;
  orderCount: number;
  historyCount: number;
  venuesFor: (market: any) => VenueRef[];
  flashClass: (symbol: string) => string;
  selectMarket: (symbol: string) => () => void;
  navigate: (screen: string) => () => void;
  showToast: (text: string) => void;
  setSpot?: () => void;
  setPerps?: () => void;
}

const VIEW_ICONS = {
  positions: "m12 3 9 5-9 5-9-5 9-5zM3 13l9 5 9-5",
  holdings: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v10",
  orders: "M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 8v4l3 2",
  star: "m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z",
  people:
    "M16 19v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 19v-1a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8",
};

/** The product header's icons are fixed markup, kept verbatim so they serialize identically. */
function productIcon(shapes: string) {
  return (
    '<svg width="16" height="16" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="fill:none;stroke:currentColor">' +
    shapes +
    "</svg>"
  );
}

function pill(isOn: boolean) {
  return { cls: "hb-pill" + (isOn ? " is-on" : ""), pressed: isOn ? "true" : "false" } as const;
}

/** The phone-only pages behind the tab bar: Positions, Activity and Watchlist. */
export function buildPhoneViewModel(input: PhoneViewModelInput) {
  const { terminal, state, isSpot, markets } = input;
  const screen: string = state.screen;
  const predictions = predictionCounts();

  const ordersTab = state.mtPos === "ord" ? "ord" : "pos";
  const hostMode: Product = isSpot ? "spot" : "perps";
  const showsPredictions = state.mtProduct === "pred" && screen !== "activity";
  const product: Product = showsPredictions ? "pred" : hostMode;
  const view: PositionsView =
    screen === "activity"
      ? "hist"
      : showsPredictions
        ? (state.mtPredView as PositionsView) || "pos"
        : ordersTab;
  const holdingCount = ((state.holdings as { qty: number }[]) || []).filter(
    (holding) => holding.qty > 1e-12,
  ).length;
  const openCount = isSpot ? holdingCount : input.positionCount;

  const posTabs = [
    [
      "pos",
      isSpot ? "Holdings" : "Positions",
      openCount,
      VIEW_ICONS[isSpot ? "holdings" : "positions"],
    ],
    ["ord", "Open Orders", input.orderCount, VIEW_ICONS.orders],
  ].map((tab) => ({
    label: tab[1] as string,
    count: String(tab[2]),
    icon: tab[3] as string,
    ...pill(ordersTab === tab[0]),
    pick: () => {
      terminal.setState({ mtPos: tab[0] });
    },
  }));

  function showView(nextView: PositionsView, nextProduct: Product) {
    const mtProductsShown = { ...state.mtProductsShown, [product]: true, [nextProduct]: true };
    if (nextProduct === "pred") {
      terminal.setState({
        screen: "positions",
        mtProduct: "pred",
        mtPredView: nextView,
        mtProductsShown,
      });
      return;
    }
    if (nextProduct !== hostMode) {
      (nextProduct === "spot" ? input.setSpot : input.setPerps)?.();
    }
    const remountsLists =
      nextView !== "hist" && (nextView !== ordersTab || nextProduct !== hostMode);
    terminal.setState({
      ...(nextView === "hist" ? { screen: "activity" } : { screen: "positions", mtPos: nextView }),
      mtProduct: null,
      mtProductsShown,
      mtPredLeads: state.mtPredLeads || (!!wasShown.pred && remountsLists),
    });
  }

  const viewCounts: Record<PositionsView, string> = showsPredictions
    ? { pos: String(predictions.positions), ord: "0", hist: "" }
    : { pos: posTabs[0].count, ord: posTabs[1].count, hist: "" };
  const views = (
    [
      ["pos", "Positions", '<path d="M12 3 3 8l9 5 9-5z"/><path d="m3 13 9 5 9-5"/>'],
      ["ord", "Open Orders", '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'],
      ["hist", "History", '<path d="M4 6h16M4 12h16M4 18h10"/>'],
    ] as const
  ).map((entry) => {
    const key = entry[0];
    return {
      key,
      label: entry[1],
      iconHtml: productIcon(entry[2]),
      count: viewCounts[key],
      ...pill(view === key),
      pick: () => showView(key, product),
    };
  });

  // A product that has been selected before keeps an empty class attribute once deselected.
  const wasShown: Record<string, boolean> = { ...state.mtProductsShown };
  const products = (
    [
      ["perps", "Perps"],
      ["spot", "Spot"],
      ["pred", "Predictions"],
    ] as const
  ).map((entry) => {
    const isOn = product === entry[0];
    return {
      key: entry[0],
      label: entry[1],
      cls: isOn ? "is-on" : wasShown[entry[0]] ? "" : undefined,
      pressed: isOn ? "true" : "false",
      pick: () => showView(view, entry[0]),
    } as const;
  });

  const predictionsView = showsPredictions ? view : (state.mtPredView as PositionsView) || "pos";
  const predictionsEmpty =
    predictionsView === "ord"
      ? { title: "No Open Orders", sub: "Limit orders on prediction markets show up here." }
      : predictions.positions === 0
        ? { title: "No Open Positions", sub: "Shares you buy on prediction markets show up here." }
        : null;

  const favorites: Record<string, boolean> = state.fav || {};
  const starredMarkets = markets.filter((market) => !!favorites[market.sym]);
  const favRows = starredMarkets.map((market) => {
    const priceText = formatPrice(market.price);
    const dotIndex = priceText.indexOf(".");
    return {
      venues: input
        .venuesFor(market)
        .slice()
        .sort((a, b) => b.mul - a.mul)
        .slice(0, 3)
        .map((venue) => ({ logo: venue.logo, name: venue.name })),
      chgA: (market.chg >= 0 ? "▲ " : "▼ ") + Math.abs(market.chg).toFixed(2) + "%",
      flash: input.flashClass(market.sym),
      pWhole: dotIndex > -1 ? priceText.slice(0, dotIndex) : priceText,
      pCents: dotIndex > -1 ? priceText.slice(dotIndex) : "",
      sym: market.sym,
      lev: isSpot ? "" : market.max + "x",
      logo: LOGOS[market.sym.toLowerCase()],
      vol: "$" + market.vol.replace("$", ""),
      dir: market.chg >= 0 ? "up" : "down",
      open: input.selectMarket(market.sym),
    };
  });

  const now: number = state.now || Date.now();
  const dayNumber = Math.floor(now / DAY_MS);
  const watchedSince: Record<string, number> = state.cpWatch || defaultWatchedTraders(dayNumber);
  const personRows = TRADERS.map((trader) => {
    const id = trader.id;
    const isWatched = watchedSince[id] != null;
    const daysWatched = isWatched
      ? Math.max(0, Math.min(999, Math.floor((now - watchedSince[id]) / DAY_MS)))
      : 0;
    const returnPct = traderReturn(trader, dayNumber, 30);
    return {
      id,
      name: id,
      av: faceAvatar(id),
      ret: (returnPct >= 0 ? "+" : "") + returnPct.toFixed(2) + "%",
      retCls: returnPct >= 0 ? "up" : "down",
      returnPct,
      isWatched,
      sub: isWatched
        ? daysWatched < 1
          ? "Added Today"
          : "Watching " + daysWatched + (daysWatched === 1 ? " day" : " days")
        : trader.tag,
      btnCls: "mt-watch" + (isWatched ? " is-on" : ""),
      pressed: isWatched ? "true" : "false",
      btnAria: isWatched ? "Stop watching " + id : "Watch " + id,
      toggle: () => {
        const next = { ...watchedSince };
        if (isWatched) {
          delete next[id];
        } else {
          next[id] = now;
        }
        terminal.setState({ cpWatch: next });
        input.showToast(isWatched ? "Stopped watching " + id : "Watching " + id);
      },
    } as const;
  }).sort((a, b) => b.returnPct - a.returnPct);
  const people = personRows.filter((person) => person.isWatched);
  const suggest = personRows.filter((person) => !person.isWatched);

  const hostWatchTab = state.mtW === "people" ? "people" : "markets";
  const watchPredictions = !!state.mtWPred;
  const pickWatchTab = (tab: "markets" | "people") => () => {
    terminal.setState({
      mtW: tab,
      mtWPred: false,
      mtWPredLeads: state.mtWPredLeads || (!!state.mtWPredShown && tab !== hostWatchTab),
    });
  };
  const wTabs = [
    {
      label: "Markets",
      count: String(starredMarkets.length),
      icon: VIEW_ICONS.star,
      isPredictions: false,
      ...pill(hostWatchTab === "markets"),
      pick: pickWatchTab("markets"),
    },
    {
      label: "Predictions",
      count: String(predictions.watched),
      icon: "",
      iconHtml: productIcon(
        '<path d="M11 3a9 9 0 1 0 10 10H11z"/><path d="M14 3v7h7a8 8 0 0 0-7-7z"/>',
      ),
      isPredictions: true,
      cls: "hb-pill pmx-wp" + (watchPredictions ? " is-on" : ""),
      pressed: watchPredictions ? "true" : "false",
      pick: () => {
        terminal.setState({ mtWPred: true, mtWPredShown: true });
      },
    },
    {
      label: "People",
      count: String(people.length),
      icon: VIEW_ICONS.people,
      isPredictions: false,
      ...pill(hostWatchTab === "people"),
      pick: pickWatchTab("people"),
    },
  ];

  const closeOverlays = { sheet: "closed", vpanel: false, drawer: "closed", profile: false };

  return {
    onPhone: input.isMobile,
    posTabs,
    views,
    products,
    showsPredictions,
    positionsPageCls: "page page-mt page-mpos" + (showsPredictions ? " pmx-pred" : ""),
    // Once shown, the predictions list stays mounted (hidden by the page class) with its last view,
    // and moves ahead of the other lists the first time they are swapped.
    keepsPredictions: showsPredictions || !!wasShown.pred,
    predictionsLead: !!state.mtPredLeads,
    predictionsView,
    predictionsEmpty,
    noAct: input.historyCount === 0,
    wTabs,
    wMarkets: hostWatchTab === "markets",
    wPeople: hostWatchTab === "people",
    wPredictions: watchPredictions,
    keepsWatchedPredictions: watchPredictions || !!state.mtWPredShown,
    watchedPredictionsLead: !!state.mtWPredLeads,
    watchlistPageCls: "page page-mt page-mwl" + (watchPredictions ? " pmx-pred" : ""),
    favRows,
    noFav: starredMarkets.length === 0,
    people,
    noPeople: people.length === 0,
    suggest,
    tabs: {
      explore: screen === "home" || screen === "detail" ? "is-active" : "",
      predict: screen === "predict" ? "is-active" : "",
      positions: screen === "positions" ? "is-active" : "",
      activity: screen === "activity" ? "is-active" : "",
      watchlist: screen === "watchlist" ? "is-active" : "",
      profile: screen === "profile" ? "is-active" : "",
    },
    goExplore: () => {
      terminal.setState({
        ...closeOverlays,
        screen: "home",
        watchOpen: null,
        hmView: "markets",
        hmQ: "",
      });
    },
    goPredict: input.navigate("predict"),
    openPrediction: (marketId: string) => () => {
      terminal.setState({ screen: "predict", predictMarket: marketId, profile: false });
    },
    goPositions: () => {
      terminal.setState({ ...closeOverlays, screen: "positions", hmQ: "" });
    },
    goActivity: input.navigate("activity"),
    goWatchlist: input.navigate("watchlist"),
  };
}
