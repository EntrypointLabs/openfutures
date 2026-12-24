import { CATEGORY_LABEL } from "./data";
import {
  findMarket,
  findSource,
  focusOutcome,
  markets,
  marketsIn,
  positionInfo,
  positions,
  sources,
} from "./store";
import type { Market, Position, Source } from "./types";

export type SearchTab = "all" | "assets" | "markets" | "live" | "ending" | "sources" | "positions";

export const SEARCH_TABS: [SearchTab, string, string][] = [
  ["all", "All", "search"],
  ["assets", "Markets", "grid"],
  ["markets", "Predictions", "trend"],
  ["live", "Live", "flame"],
  ["ending", "Ending Soon", "clock"],
  ["sources", "Sources", "link"],
  ["positions", "Positions", "arrowUR"],
];

/** A spot or perps market, or a trading position, listed next to the prediction results. */
export interface HostSearchRow {
  logo?: string;
  title: string;
  sub?: string;
  hasTag?: boolean;
  tag?: string;
  c1: string;
  c1sub?: string;
  c1Cls?: string;
  c1subCls?: string;
  c2: string;
  c3: string;
  open?: () => void;
}

export interface HostSearchData {
  markets: HostSearchRow[];
  positions: HostSearchRow[];
}

export type SectionKey = "m" | "s" | "p" | "a" | "tp";
export type Expanded = Record<SectionKey, boolean>;

export type SearchItem =
  | { kind: "m"; market: Market; nested?: boolean; index: number }
  | { kind: "s"; source: Source; index: number }
  | { kind: "g"; source: Source; count: number }
  | { kind: "p"; position: Position; index: number }
  | { kind: "a" | "tp"; row: HostSearchRow; index: number };

export type SelectableItem = Exclude<SearchItem, { kind: "g" }>;

export interface SearchSection {
  kind: SectionKey;
  title: string;
  heads: string[];
  items: SearchItem[];
  /** Total count to offer behind "Show All", or 0 when everything is listed. */
  more: number;
}

const COLLAPSED: Record<SectionKey, number> = { m: 5, s: 3, p: 3, a: 5, tp: 3 };

function has(text: string | undefined, query: string) {
  return String(text || "")
    .toLowerCase()
    .includes(query);
}

export function sourceName(market: Market) {
  return findSource(market.source)?.name || "";
}

export function focusName(market: Market) {
  return market.focusName || (market.type === "multi" ? focusOutcome(market).name : "");
}

function matchesOwnText(market: Market, query: string) {
  return (
    has(market.q, query) ||
    has(CATEGORY_LABEL[market.cat], query) ||
    has(market.focusName, query) ||
    market.outcomes.some((outcome) => market.type === "multi" && has(outcome.name, query))
  );
}

function matchesMarket(market: Market, query: string) {
  return (
    matchesOwnText(market, query) ||
    has(sourceName(market), query) ||
    (!!market.live && has(market.live.label, query))
  );
}

function matchesHost(row: HostSearchRow, query: string) {
  return !query || has(row.title, query) || has(row.sub, query);
}

const byVolume = (a: Market, b: Market) => b.vol - a.vol;

export function searchCounts(host: HostSearchData): Record<SearchTab, number> {
  const predictions = markets.length;
  const held = positions.length + host.positions.length;
  return {
    markets: predictions,
    live: marketsIn("live").length,
    ending: marketsIn("ending").length,
    sources: sources.length,
    positions: held,
    assets: host.markets.length,
    all: predictions + sources.length + held + host.markets.length,
  };
}

export function searchSections(options: {
  query: string;
  tab: SearchTab;
  expanded: Expanded;
  host: HostSearchData;
  /** Prediction results come first when the search was opened from the predictions pages. */
  predictionsFirst: boolean;
}): { sections: SearchSection[]; rows: SelectableItem[] } {
  const { tab, expanded, host } = options;
  const query = options.query.trim().toLowerCase();
  type Draft = Omit<SearchSection, "items"> & { items: object[] };
  const own: Draft[] = [];
  const showMarkets = tab === "all" || tab === "markets" || tab === "live" || tab === "ending";
  const showSources = tab === "all" || tab === "sources";
  const showPositions = tab === "all" || tab === "positions";
  const matchedSources = sources.filter(
    (source) => !query || has(source.name, query) || has(source.sub, query),
  );
  // A query that names a source lists every market that source settles under it.
  const settledBy: Record<string, Market[]> = {};
  if (query && showSources) {
    matchedSources.forEach((source) => {
      settledBy[source.id] = markets.filter((market) => market.source === source.id).sort(byVolume);
    });
  }
  if (showMarkets) {
    const base =
      tab === "live"
        ? marketsIn("live")
        : tab === "ending"
          ? marketsIn("ending")
          : markets.slice().sort(byVolume);
    const list = base.filter((market) => {
      if (!query) {
        return true;
      }
      if (tab === "all" && settledBy[market.source]) {
        return false;
      }
      return tab === "all"
        ? matchesOwnText(market, query) || has(sourceName(market), query)
        : matchesMarket(market, query);
    });
    const limit = tab === "all" && !query && !expanded.m ? COLLAPSED.m : list.length;
    if (list.length) {
      own.push({
        kind: "m",
        title:
          tab === "live"
            ? "Live Markets"
            : tab === "ending"
              ? "Ending Soon"
              : !query && tab === "all"
                ? "Most Traded Predictions"
                : "Prediction Markets",
        heads: ["Chance", "Volume", "Closes"],
        items: list.slice(0, limit).map((market) => ({ kind: "m", market })),
        more: list.length > limit ? list.length : 0,
      });
    }
  }
  if (showSources && matchedSources.length) {
    const limit = tab === "all" && !query && !expanded.s ? COLLAPSED.s : matchedSources.length;
    const items: object[] = [];
    matchedSources.slice(0, limit).forEach((source) => {
      items.push({ kind: "s", source });
      const settled = settledBy[source.id];
      if (settled?.length) {
        items.push({ kind: "g", source, count: settled.length });
        settled.forEach((market) => items.push({ kind: "m", market, nested: true }));
      }
    });
    own.push({
      kind: "s",
      title: "Resolution Sources",
      heads: ["Markets", "Last Read", "Volume"],
      items,
      more: matchedSources.length > limit ? matchedSources.length : 0,
    });
  }
  if (showPositions) {
    const held = positions.filter((position) => {
      if (!query) {
        return true;
      }
      const market = findMarket(position.marketId);
      return !!market && (matchesMarket(market, query) || has(positionInfo(position).label, query));
    });
    const limit = tab === "all" && !query && !expanded.p ? COLLAPSED.p : held.length;
    if (held.length) {
      own.push({
        kind: "p",
        title: "Your Prediction Positions",
        heads: ["P&L", "Size", "Value"],
        items: held.slice(0, limit).map((position) => ({ kind: "p", position })),
        more: held.length > limit ? held.length : 0,
      });
    }
  }
  const hosted: Draft[] = [];
  if (tab === "all" || tab === "assets") {
    const list = host.markets.filter((row) => matchesHost(row, query));
    const limit = tab === "all" && !query && !expanded.a ? COLLAPSED.a : Math.min(list.length, 50);
    if (list.length) {
      hosted.push({
        kind: "a",
        title: query ? "Spot and Perps Markets" : "Most Traded Spot and Perps",
        heads: ["Price", "24h Volume", "Open Interest"],
        items: list.slice(0, limit).map((row) => ({ kind: "a", row })),
        more: list.length > limit && tab === "all" && !query ? list.length : 0,
      });
    }
  }
  if (showPositions) {
    const list = host.positions.filter((row) => matchesHost(row, query));
    const limit = tab === "all" && !query && !expanded.tp ? COLLAPSED.tp : list.length;
    if (list.length) {
      hosted.push({
        kind: "tp",
        title: "Your Trading Positions",
        heads: ["P&L", "Size", "Value"],
        items: list.slice(0, limit).map((row) => ({ kind: "tp", row })),
        more: list.length > limit ? list.length : 0,
      });
    }
  }
  const drafts = options.predictionsFirst ? own.concat(hosted) : hosted.concat(own);
  const rows: SelectableItem[] = [];
  const sections = drafts.map((draft) => ({
    ...draft,
    items: draft.items.map((item) => {
      if ((item as SearchItem).kind === "g") {
        return item as SearchItem;
      }
      const selectable = { ...item, index: rows.length } as SelectableItem;
      rows.push(selectable);
      return selectable;
    }),
  }));
  return { sections, rows };
}
