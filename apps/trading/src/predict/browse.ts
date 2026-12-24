import { CATEGORIES, CATEGORY_LABEL } from "./data";
import { seededRandom } from "./random";
import { isLive, markets, marketsIn, priceSeries, sideLabel, ui } from "./store";
import type { CategoryId, Market, Outcome, SortId } from "./types";

export const SORTS: [SortId, string][] = [
  ["volume", "Volume"],
  ["newest", "Newest"],
  ["ending", "Ending Soon"],
  ["move", "Biggest Move"],
];

const FEATURED_COUNT = 3;
const SIDE_PANEL_COUNT = 3;

export function sortLabel(id: SortId) {
  return (SORTS.find((sort) => sort[0] === id) || SORTS[0])[1];
}

export function isCategory(id: unknown): id is CategoryId {
  return CATEGORIES.some((category) => category.id === id);
}

export function leadingOutcome(market: Market): Outcome {
  return market.outcomes.reduce(
    (best, outcome) => (outcome.p > best.p ? outcome : best),
    market.outcomes[0],
  );
}

export function biggestMover(market: Market): Outcome {
  return market.outcomes.reduce(
    (best, outcome) => (Math.abs(outcome.d) > Math.abs(best.d) ? outcome : best),
    market.outcomes[0],
  );
}

function openedRank(market: Market) {
  return seededRandom(market.id + "opened")();
}

/** What a market's single headline outcome is called: the outcome, the team, or just Yes. */
export function outcomeTitle(market: Market, outcome: Outcome) {
  return market.type === "multi" ? outcome.name : market.focusName || sideLabel(market, "yes");
}

export function sortedMarkets(list: Market[], sort: SortId): Market[] {
  const sorted = list.slice();
  if (sort === "volume") {
    sorted.sort((a, b) => b.vol - a.vol);
  } else if (sort === "newest") {
    sorted.sort((a, b) => openedRank(a) - openedRank(b));
  } else if (sort === "ending") {
    sorted.sort((a, b) => a.closes - b.closes);
  } else if (sort === "move") {
    sorted.sort((a, b) => Math.abs(biggestMover(b).d) - Math.abs(biggestMover(a).d));
  }
  return sorted;
}

export function featuredMarkets(category: CategoryId): Market[] {
  return marketsIn(category)
    .sort((a, b) => b.vol - a.vol)
    .slice(0, FEATURED_COUNT);
}

export function liveMarkets(): Market[] {
  return markets.filter(isLive);
}

export function biggestMoves(): { market: Market; outcome: Outcome }[] {
  return markets
    .filter((market) => !isLive(market))
    .map((market) => ({ market, outcome: biggestMover(market) }))
    .sort((a, b) => Math.abs(b.outcome.d) - Math.abs(a.outcome.d))
    .slice(0, SIDE_PANEL_COUNT);
}

export function categoryTitle(category: CategoryId) {
  if (category === "all") {
    return "All Markets";
  }
  if (category === "live") {
    return "Live Markets";
  }
  if (category === "ending") {
    return "Ending Soon";
  }
  return CATEGORY_LABEL[category] + " Markets";
}

/** The three most likely outcomes, which are the lines drawn on a featured market's chart. */
export function chartOutcomes(market: Market): Outcome[] {
  return market.outcomes
    .slice()
    .sort((a, b) => b.p - a.p)
    .slice(0, 3);
}

/** Outcomes listed on a featured card: at most `limit`, the most likely ones, in market order. */
export function featuredRows(market: Market, limit: number): Outcome[] {
  if (market.type !== "multi" || market.outcomes.length <= limit) {
    return market.outcomes;
  }
  const kept = market.outcomes
    .slice()
    .sort((a, b) => b.p - a.p)
    .slice(0, limit);
  return market.outcomes.filter((outcome) => kept.includes(outcome));
}

export function sparklinePath(market: Market, outcome: Outcome, width: number, height: number) {
  const raw = priceSeries(market, outcome.id, "1D");
  const bucket = 4;
  const values: number[] = [];
  for (let i = 0; i < raw.length; i += bucket) {
    const chunk = raw.slice(i, i + bucket);
    values.push(chunk.reduce((sum, point) => sum + point.p, 0) / chunk.length);
  }
  values.push(outcome.p);
  const low = Math.min(1, ...values);
  const high = Math.max(0, ...values);
  const span = Math.max(0.02, high - low);
  return values
    .map(
      (value, i) =>
        (i ? "L" : "M") +
        ((i / (values.length - 1)) * width).toFixed(1) +
        " " +
        ((1 - (value - low) / span) * (height - 4) + 2).toFixed(1),
    )
    .join("");
}

const CHART_WIDTH = 600;
const CHART_HEIGHT = 200;
const GRID_STEPS = [0.05, 0.1, 0.2, 0.25, 0.5];

export interface FeaturedChart {
  width: number;
  height: number;
  /** Grid lines from the bottom up: position from the top in percent, and the label. */
  gridLines: { top: string; label: string }[];
  /** One path per outcome, in the order given. */
  paths: string[];
  dotTop: string;
}

export function featuredChart(market: Market, outcomes: Outcome[]): FeaturedChart {
  const series = outcomes.map((outcome) => priceSeries(market, outcome.id, "1D"));
  let low = 1;
  let high = 0;
  series.forEach((points) => {
    points.forEach((point) => {
      low = Math.min(low, point.p);
      high = Math.max(high, point.p);
    });
  });
  let step = 0.5;
  let bottom = 0;
  let top = 1;
  for (const candidate of GRID_STEPS) {
    step = candidate;
    bottom = Math.max(0, Math.floor((low - 0.01) / step + 1e-9) * step);
    top = Math.min(1, Math.ceil((high + 0.01) / step - 1e-9) * step);
    if ((top - bottom) / step <= 4.001) {
      break;
    }
  }
  const span = top - bottom || 1;
  const gridLines = [];
  for (let value = bottom; value <= top + 1e-9; value += step) {
    gridLines.push({
      top: ((1 - (value - bottom) / span) * 100).toFixed(2) + "%",
      label: Math.round(value * 100) + "%",
    });
  }
  const paths = series.map((points) =>
    points
      .map(
        (point, i) =>
          (i ? "L" : "M") +
          ((i / (points.length - 1)) * CHART_WIDTH).toFixed(1) +
          " " +
          ((1 - (point.p - bottom) / span) * CHART_HEIGHT).toFixed(1),
      )
      .join(""),
  );
  return {
    width: CHART_WIDTH,
    height: CHART_HEIGHT,
    gridLines,
    paths,
    dotTop: ((1 - (outcomes[0].p - bottom) / span) * 100).toFixed(2) + "%",
  };
}

export function setCategory(category: CategoryId) {
  const browse = ui.browse;
  if (category === "ending" && browse.sort === "volume") {
    browse.sort = "ending";
    browse.autoSort = true;
  } else if (browse.autoSort) {
    browse.sort = "volume";
    browse.autoSort = false;
  }
  browse.cat = category;
  browse.hero = 0;
  if (ui.route.name === "browse") {
    ui.route = { name: "browse", params: { cat: category } };
  }
}

export function setSort(sort: SortId) {
  ui.browse.sort = sort;
  ui.browse.autoSort = false;
}

/** Applies the category a browse page is opened with. */
export function enterBrowse(category: CategoryId) {
  const browse = ui.browse;
  browse.cat = isCategory(category) ? category : "all";
  if (browse.autoSort && browse.cat !== "ending") {
    browse.sort = "volume";
    browse.autoSort = false;
  }
}
