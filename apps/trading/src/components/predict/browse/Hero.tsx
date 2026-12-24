import type { AnimationEvent, KeyboardEvent, ReactNode } from "react";
import {
  chartOutcomes,
  featuredChart,
  featuredRows,
  leadingOutcome,
  outcomeTitle,
} from "@/predict/browse";
import { CATEGORY_LABEL } from "@/predict/data";
import { openMarket } from "@/predict/navigation";
import { findSource, sideLabel } from "@/predict/store";
import type { CategoryId, Market, Outcome, SortId } from "@/predict/types";
import { usePredictHost } from "../host";
import { Icon } from "../icons";
import { MarketIcon } from "../MarketIcon";
import { BuyPair, Chance, ClosesBadge, Delta, LiveLine, Volume, WatchStar } from "./parts";
import { OutcomeRows } from "./OutcomeRows";

export interface HeroModel {
  featured: { market: Market; rows: Outcome[]; legend: Outcome[] }[];
  live: { market: Market; outcome: Outcome }[];
  movers: { market: Market; outcome: Outcome }[];
}

export function buildHeroModel(
  featured: Market[],
  live: Market[],
  movers: { market: Market; outcome: Outcome }[],
  mobile: boolean,
): HeroModel {
  return {
    featured: featured.map((market) => ({
      market,
      rows: featuredRows(market, mobile ? 3 : 5),
      legend: chartOutcomes(market),
    })),
    live: live.map((market) => ({ market, outcome: leadingOutcome(market) })),
    movers,
  };
}

function openOnKey(open: () => void) {
  return (event: KeyboardEvent) => {
    if ((event.key === "Enter" || event.key === " ") && event.target === event.currentTarget) {
      event.preventDefault();
      open();
    }
  };
}

function FeaturedChart({ market }: { market: Market }) {
  const chart = featuredChart(market, chartOutcomes(market));
  return (
    <div className="pmb-plot" data-chart={market.id}>
      {chart.gridLines.map((line, i) => (
        <i key={i} className="pmb-gl" style={{ top: line.top }}>
          <span className="num">{line.label}</span>
        </i>
      ))}
      <svg
        viewBox={"0 0 " + chart.width + " " + chart.height}
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {chart.paths.map((path, i) => <path key={i} className={"pmb-l" + i} d={path} />).reverse()}
      </svg>
      <b className="pmb-dot" style={{ top: chart.dotTop }} />
    </div>
  );
}

function FeaturedCard({
  entry,
  index,
  active,
  mobile,
}: {
  entry: HeroModel["featured"][number];
  index: number;
  active: boolean;
  mobile: boolean;
}) {
  const host = usePredictHost();
  const { market, rows, legend } = entry;
  const multi = market.type === "multi";
  const outcome = market.outcomes[0];
  const source = findSource(market.source);
  const open = () => openMarket(host, market.id);
  return (
    <article
      className={"pmb-hc pm-card" + (multi ? " is-multi" : " is-binary") + (active ? " is-on" : "")}
      data-open={market.id}
      data-hero-card={index}
      tabIndex={0}
      role="link"
      aria-label={market.q}
      onClick={open}
      onKeyDown={openOnKey(open)}
    >
      <header className="pmb-hc-h">
        <MarketIcon market={market} size={mobile ? 40 : 48} />
        <div className="pmb-hc-t">
          <div className="pmb-hc-eye">
            <span>{CATEGORY_LABEL[market.cat] || ""}</span>
            <LiveLine market={market} />
          </div>
          <h2 className="pmb-hc-q">{market.q}</h2>
        </div>
        <WatchStar market={market} />
      </header>
      <div className="pmb-hc-b">
        <div className="pmb-hc-l">
          {multi ? (
            <div className="pmb-rows pmb-hc-rows">
              <OutcomeRows market={market} outcomes={rows} />
            </div>
          ) : (
            <>
              <div className="pmb-big">
                <Chance market={market} outcome={outcome} className="pmb-big-v" />
                <div className="pmb-big-m">
                  <span className="pmb-big-l">
                    {(market.focusName ? market.focusName + " " : "") + "Chance"}
                  </span>
                  <Delta market={market} outcome={outcome} />
                </div>
              </div>
              <BuyPair market={market} outcome={outcome} />
            </>
          )}
        </div>
        <div className="pmb-hc-c">
          <div className="pmb-legend">
            {legend.map((line, i) => (
              <span key={line.id} className="pmb-lg">
                <i className={"pmb-sw pmb-l" + i} />
                <span className="pmb-lg-n">{multi ? line.name : sideLabel(market, "yes")}</span>
                <Chance market={market} outcome={line} className="pmb-lg-p" />
              </span>
            ))}
            <span className="pmb-lg-cap">Past 24 Hours</span>
          </div>
          <div className="pmb-chart">
            <FeaturedChart market={market} />
          </div>
        </div>
      </div>
      <footer className="pmb-hc-f">
        <span>
          <Volume market={market} /> vol
        </span>
        <ClosesBadge market={market} />
        {source ? (
          <span className="pmb-src">
            <Icon name="link" size={14} />
            {source.name}
          </span>
        ) : null}
      </footer>
    </article>
  );
}

function SideRow({
  market,
  outcome,
  sub,
  right,
}: {
  market: Market;
  outcome: Outcome;
  sub: ReactNode;
  right: ReactNode;
}) {
  const host = usePredictHost();
  return (
    <button
      type="button"
      className="pmb-sr"
      data-open={market.id}
      onClick={() => openMarket(host, market.id)}
    >
      <MarketIcon market={market} size={32} />
      <span className="pmb-sr-m">
        <span className="pmb-sr-q">{market.q}</span>
        <span className="pmb-sr-s">{sub}</span>
      </span>
      <span className="pmb-sr-r">
        <Chance market={market} outcome={outcome} className="pmb-sr-p" />
        {right}
      </span>
    </button>
  );
}

function LiveTiles({
  live,
  onCategory,
}: {
  live: HeroModel["live"];
  onCategory: (category: CategoryId) => void;
}) {
  const host = usePredictHost();
  return (
    <>
      <div className="pmb-sec-h">
        <h2 className="pmb-sec-t">Live Now</h2>
        <button
          type="button"
          className="pmb-link"
          data-cat="live"
          onClick={() => onCategory("live")}
        >
          View All
        </button>
      </div>
      <div className="pmb-tiles pm-scrollx">
        {live.map(({ market, outcome }) => (
          <button
            key={market.id}
            type="button"
            className="pmb-tile pm-card"
            data-open={market.id}
            onClick={() => openMarket(host, market.id)}
          >
            <span className="pmb-tile-top">
              <span className="pm-live">{market.live!.clock}</span>
              <Chance market={market} outcome={outcome} className="pmb-tile-p" />
            </span>
            <span className="pmb-tile-q">{market.q}</span>
            <span className="pmb-tile-s num">
              {market.live!.score || outcomeTitle(market, outcome)}
            </span>
          </button>
        ))}
      </div>
    </>
  );
}

export function Hero({
  model,
  mobile,
  active,
  onHero,
  onCategory,
  onSort,
}: {
  model: HeroModel;
  mobile: boolean;
  active: number;
  onHero: (index: number) => void;
  onCategory: (category: CategoryId) => void;
  onSort: (sort: SortId) => void;
}) {
  const { featured, live, movers } = model;
  const onProgressEnd = (event: AnimationEvent) => {
    if (event.animationName === "pmbProg" && !mobile) {
      onHero(active + 1);
    }
  };
  return (
    <section className="pmb-hero" aria-label="Featured Markets" onAnimationEnd={onProgressEnd}>
      <div className="pmb-hero-main">
        <div className={"pmb-hero-track" + (mobile ? " pm-scrollx" : "")}>
          {featured.map((entry, i) => (
            <FeaturedCard
              key={entry.market.id}
              entry={entry}
              index={i}
              active={i === active}
              mobile={mobile}
            />
          ))}
        </div>
        {!mobile && featured.length > 1 ? (
          <div className="pmb-pager" role="tablist" aria-label="Featured Markets">
            {featured.map(({ market }, i) => (
              <button
                key={market.id}
                type="button"
                role="tab"
                className={"pmb-pg" + (i === active ? " is-active" : "")}
                aria-selected={i === active}
                data-hero={i}
                onClick={() => onHero(i)}
              >
                <i className="pmb-prog">
                  <i />
                </i>
                <span>{market.q}</span>
              </button>
            ))}
            <span className="pmb-pg-nav">
              <button
                type="button"
                className="pmb-ib"
                data-hero-step="-1"
                aria-label="Previous Market"
                onClick={() => onHero(active - 1)}
              >
                <Icon name="back" size={16} />
              </button>
              <button
                type="button"
                className="pmb-ib"
                data-hero-step="1"
                aria-label="Next Market"
                onClick={() => onHero(active + 1)}
              >
                <Icon name="chevRight" size={16} />
              </button>
            </span>
          </div>
        ) : null}
      </div>
      {mobile ? (
        live.length ? (
          <LiveTiles live={live} onCategory={onCategory} />
        ) : null
      ) : (
        <aside className="pmb-side">
          <div className="pmb-panel pm-card">
            <div className="pmb-panel-h">
              <h2 className="pmb-sec-t">Live Now</h2>
              <button
                type="button"
                className="pmb-link"
                data-cat="live"
                onClick={() => onCategory("live")}
              >
                View All
              </button>
            </div>
            {live.slice(0, 3).map(({ market, outcome }) => (
              <SideRow
                key={market.id}
                market={market}
                outcome={outcome}
                sub={
                  <>
                    <span className="pm-live">{market.live!.clock}</span>
                    {market.live!.score ? <span className="num">{market.live!.score}</span> : null}
                  </>
                }
                right={<span className="pmb-sr-x">{outcomeTitle(market, outcome)}</span>}
              />
            ))}
          </div>
          <div className="pmb-panel pm-card">
            <div className="pmb-panel-h">
              <h2 className="pmb-sec-t">Biggest Moves</h2>
              <button
                type="button"
                className="pmb-link"
                data-sort="move"
                onClick={() => onSort("move")}
              >
                View All
              </button>
            </div>
            {movers.map(({ market, outcome }) => (
              <SideRow
                key={market.id}
                market={market}
                outcome={outcome}
                sub={outcomeTitle(market, outcome)}
                right={<Delta market={market} outcome={outcome} />}
              />
            ))}
          </div>
        </aside>
      )}
    </section>
  );
}
