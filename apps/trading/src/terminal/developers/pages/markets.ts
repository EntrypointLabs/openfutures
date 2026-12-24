import { formatCompact, parseCompact } from "@openfutures/core";
import { LOGOS } from "@/assets/logos";
import { MARKETS } from "@/data/markets";
import { SPOT_MARKETS } from "@/data/spot";
import type { DevContext } from "@/terminal/developers/context";
import type { Market } from "@openfutures/core";

type ProductId = "perps" | "spot" | "stocks" | "gold" | "fx";

interface MarketsState {
  dvUnl?: Record<string, boolean>;
  dvProdOff?: Record<string, boolean>;
  dvRoute?: Record<string, string>;
  dvMProd?: ProductId;
  dvMQ?: string;
}

interface Listing {
  key: string;
  market: Market;
  suffix: string;
  perp: boolean;
  venues: string[];
}

const PRODUCTS: [id: ProductId, name: string, description: string][] = [
  ["perps", "Perps", "Long or Short With Leverage"],
  ["spot", "Spot", "Buy and Hold Crypto"],
  ["stocks", "Stocks", "Tokenized equities, ETFs and indices"],
  ["gold", "Gold", "Gold, spot and perpetual"],
  ["fx", "FX", "Major Currency Pairs"],
];

const DEFAULT_DELISTED: Record<string, boolean> = {
  "p:PEPE": true,
  "s:PEPE": true,
  "p:DOGE": true,
};
const DEFAULT_PRODUCTS_OFF: Record<string, boolean> = { fx: true };
const VENUE_LOGOS_SHOWN = 5;
const SMART_ROUTING = "smart";

const isFx = (market: Market) => market.cat === "Forex";
const isStock = (market: Market) => market.cat === "Stocks" || market.cat === "Indices";
const isGold = (market: Market) => market.sym === "XAU";

/** Venue routing per product and the markets the app lists. */
export function buildMarketsPage(ctx: DevContext) {
  const state = ctx.stateOf<MarketsState>();
  const delisted = state.dvUnl || DEFAULT_DELISTED;
  const productsOff = state.dvProdOff || DEFAULT_PRODUCTS_OFF;
  const routes = state.dvRoute || {};
  const perpVenueIds = ctx.perpVenues.map((venue) => venue.id);
  const spotVenueIds = ctx.spotVenues.map((venue) => venue.id);

  const perpListing = (market: Market): Listing => ({
    key: "p:" + market.sym,
    market,
    suffix: "-PERP",
    perp: true,
    venues: market.venues || perpVenueIds,
  });
  const spotListing = (market: Market): Listing => ({
    key: "s:" + market.sym,
    market,
    suffix: "/USDC",
    perp: false,
    venues: market.venues || spotVenueIds,
  });
  const both = (matches: (market: Market) => boolean) => [
    ...MARKETS.filter(matches).map(perpListing),
    ...SPOT_MARKETS.filter(matches).map(spotListing),
  ];
  const listingsOf = (product: ProductId): Listing[] => {
    switch (product) {
      case "perps":
        return MARKETS.filter((market) => !isFx(market) && !isStock(market) && !isGold(market)).map(
          perpListing,
        );
      case "spot":
        return SPOT_MARKETS.filter((market) => market.cat === "Crypto").map(spotListing);
      case "stocks":
        return both(isStock);
      case "gold":
        return both(isGold);
      case "fx":
        return both(isFx);
    }
  };
  const venueLogos = (venueIds: string[]) =>
    venueIds.slice(0, VENUE_LOGOS_SHOWN).map((id) => {
      const venue = ctx.venue(id);
      return { logo: venue.logo, name: venue.name };
    });

  const prods = PRODUCTS.map(([id, name, sub]) => {
    const listings = listingsOf(id);
    const venueIds = [...new Set(listings.flatMap((listing) => listing.venues))];
    const on = !productsOff[id];
    const listedCount = listings.filter((listing) => !delisted[listing.key]).length;
    return {
      id,
      name,
      sub,
      on,
      sw: ctx.switchState(on),
      rowCls: "dv-prod" + (on ? "" : " is-off"),
      count: listedCount + " of " + listings.length + " listed",
      logos: venueLogos(venueIds),
      toggle: () =>
        ctx.update(
          { dvProdOff: { ...productsOff, [id]: on } },
          on ? "Disabled Product" : "Enabled Product",
          name,
          name + (on ? " is off for your users." : " is on for your users."),
        ),
      venue: ctx.dropdown(
        "dv-route-" + id,
        name + " venue",
        [
          { v: SMART_ROUTING, label: "Smart Routing" },
          ...venueIds.map((venueId) => ({ v: venueId, label: ctx.venue(venueId).name })),
        ],
        routes[id] || SMART_ROUTING,
        (picked) => {
          const smart = picked === SMART_ROUTING;
          const venueName = smart ? "" : ctx.venue(picked).name;
          ctx.update(
            { dvRoute: { ...routes, [id]: picked } },
            "Changed Venue",
            name + " to " + (smart ? "Smart Routing" : venueName),
            name + " now routes to " + (smart ? "the best venue for each order." : venueName + "."),
          );
        },
      ),
    };
  });

  const selected = state.dvMProd || "perps";
  const query = (state.dvMQ || "").trim().toLowerCase();
  const policies = ctx.policies;
  const matching = listingsOf(selected)
    .filter(
      ({ market }) => !query || (market.sym + " " + market.name).toLowerCase().includes(query),
    )
    .map(({ key, market, suffix, perp, venues }) => {
      const listed = !delisted[key];
      const ticker = market.sym + suffix;
      const leverage = perp
        ? Math.min(market.max, policies.caps[market.cat] || policies.cap, policies.cap)
        : 0;
      const volume = parseCompact(market.vol);
      return {
        sym: ticker,
        name: market.name,
        logo: LOGOS[market.sym.toLowerCase()],
        cat: market.cat,
        kind: perp ? "Perps" : "Spot",
        vlogos: venueLogos(venues),
        vmore: venues.length > VENUE_LOGOS_SHOWN ? "+" + (venues.length - VENUE_LOGOS_SHOWN) : "",
        lev: perp ? String(leverage) : "-",
        vol: formatCompact(volume),
        sw: ctx.switchState(listed),
        rowCls: "dv-tr" + (listed ? "" : " is-muted"),
        venueCount: venues.length,
        leverage,
        volume,
        listed,
        toggle: () => {
          const next = { ...delisted };
          if (listed) {
            next[key] = true;
          } else {
            delete next[key];
          }
          ctx.update(
            { dvUnl: next },
            listed ? "Delisted Market" : "Listed Market",
            ticker,
            ticker + (listed ? " is hidden from your users." : " is live for your users."),
          );
        },
      };
    });

  const sorted = ctx.sortValues("mk", matching, [
    ["Market", "sym", (row) => row.sym],
    ["Asset Class", "cat", (row) => row.cat],
    ["Venues", "ven", (row) => row.venueCount, -1],
    ["Max Leverage (x)", "lev", (row) => row.leverage, -1],
    ["24h Volume (USD)", "vol", (row) => row.volume, -1],
    ["Listed", "on", (row) => (row.listed ? 1 : 0), -1],
  ]);
  const pager = ctx.paginate("mk", sorted.rows, 10);

  return {
    mk: {
      prods,
      tabs: PRODUCTS.map(([id, label]) => {
        const on = id === selected;
        return {
          label,
          cls: on ? "is-on" : "",
          pressed: on ? ("true" as const) : ("false" as const),
          pick: () => ctx.setState({ dvMProd: id }),
        };
      }),
      heads: sorted.heads,
      pager,
      rows: pager.rows,
      none: matching.length === 0,
      q: state.dvMQ || "",
      onQ: (event: { target: { value: string } }) => ctx.setState({ dvMQ: event.target.value }),
      tabName: PRODUCTS.find(([id]) => id === selected)![1],
    },
  };
}
