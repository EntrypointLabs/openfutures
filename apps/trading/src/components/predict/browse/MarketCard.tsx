import { useState } from "react";
import { leadingOutcome, outcomeTitle, sparklinePath } from "@/predict/browse";
import { formatSignedUsd, formatShares, formatUsd } from "@/predict/format";
import { usePredict } from "@/predict/hooks";
import { openMarket } from "@/predict/navigation";
import { openShare, positionInfo, positions, sideLabel } from "@/predict/store";
import type { Market, Position } from "@/predict/types";
import { usePredictHost } from "../host";
import { Icon } from "../icons";
import { MarketIcon } from "../MarketIcon";
import { OutcomeRows } from "./OutcomeRows";
import {
  BuyPair,
  Cents,
  Chance,
  ClosesBadge,
  Delta,
  LiveLine,
  TimeLeft,
  Volume,
  WatchStar,
  YesNoButton,
} from "./parts";

function Sparkline({ market }: { market: Market }) {
  // Drawn once: the line is a backdrop and should not jump every time the price ticks.
  const [path] = useState(() => sparklinePath(market, market.outcomes[0], 300, 48));
  return (
    <div className="pmb-spark" aria-hidden="true">
      <svg viewBox="0 0 300 48" preserveAspectRatio="none">
        <path d={path} />
      </svg>
    </div>
  );
}

export function MarketCard({ market }: { market: Market }) {
  const host = usePredictHost();
  const multi = market.type === "multi";
  const outcome = market.outcomes[0];
  const open = () => openMarket(host, market.id);
  return (
    <article
      className={"pmb-card pm-card" + (multi ? " is-multi" : " is-binary")}
      data-open={market.id}
      tabIndex={0}
      role="link"
      aria-label={market.q}
      onClick={open}
      onKeyDown={(event) => {
        if ((event.key === "Enter" || event.key === " ") && event.target === event.currentTarget) {
          event.preventDefault();
          open();
        }
      }}
    >
      <header className="pmb-card-h">
        <MarketIcon market={market} size={40} />
        <h3 className="pmb-card-q">{market.q}</h3>
        {multi ? null : (
          <div className="pmb-chance">
            <Chance market={market} outcome={outcome} className="pmb-chance-v" />
            <span className="pmb-chance-l">Chance</span>
          </div>
        )}
      </header>
      {market.live ? (
        <div className="pmb-card-live">
          <LiveLine market={market} />
        </div>
      ) : null}
      {multi ? (
        <div
          className={"pmb-rows pmb-card-rows" + (market.outcomes.length > 3 ? " is-scroll" : "")}
        >
          <OutcomeRows market={market} outcomes={market.outcomes} />
        </div>
      ) : (
        <>
          <Sparkline market={market} />
          <BuyPair market={market} outcome={outcome} />
        </>
      )}
      <footer className="pmb-card-f">
        <span className="pmb-f-l">
          <Volume market={market} /> vol
        </span>
        <span className="pmb-f-r">
          {multi ? market.outcomes.length + " outcomes" : <ClosesBadge market={market} />}
        </span>
        <WatchStar market={market} />
      </footer>
    </article>
  );
}

function MarketListRow({ market }: { market: Market }) {
  const host = usePredictHost();
  const [outcome] = useState(() => leadingOutcome(market));
  const open = () => openMarket(host, market.id);
  return (
    <div
      className="pmb-lr"
      role="row"
      data-open={market.id}
      tabIndex={0}
      onClick={open}
      onKeyDown={(event) => {
        if ((event.key === "Enter" || event.key === " ") && event.target === event.currentTarget) {
          event.preventDefault();
          open();
        }
      }}
    >
      <span className="pmb-lm" role="cell">
        <MarketIcon market={market} size={32} />
        <span className="pmb-lm-t">
          <span className="pmb-lm-q">{market.q}</span>
          {market.live ? (
            <span className="pmb-lm-s">
              <LiveLine market={market} />
            </span>
          ) : null}
        </span>
      </span>
      <span className="pmb-lo" role="cell">
        {outcomeTitle(market, outcome)}
      </span>
      <span className="pmb-ar pmb-lc" role="cell">
        <Chance market={market} outcome={outcome} className="pmb-lc-p" />
        <Delta market={market} outcome={outcome} />
      </span>
      <span className="pmb-ar pmb-lv" role="cell">
        <Volume market={market} />
      </span>
      <span className="pmb-ar pmb-lv pmb-c-closes" role="cell">
        <TimeLeft market={market} />
      </span>
      <span className="pmb-la" role="cell">
        <YesNoButton market={market} outcome={outcome} side="yes" className="pmb-yn">
          {sideLabel(market, "yes") + " "}
          <Cents market={market} outcome={outcome} side="yes" />
        </YesNoButton>
        <YesNoButton market={market} outcome={outcome} side="no" className="pmb-yn">
          {sideLabel(market, "no") + " "}
          <Cents market={market} outcome={outcome} side="no" />
        </YesNoButton>
      </span>
    </div>
  );
}

export function MarketList({ list }: { list: Market[] }) {
  return (
    <div className="pmb-list pm-card" role="table" aria-label="Markets">
      <div className="pmb-lr pmb-lh" role="row">
        <span role="columnheader">Market</span>
        <span role="columnheader">Leading Outcome</span>
        <span role="columnheader" className="pmb-ar">
          Chance
        </span>
        <span role="columnheader" className="pmb-ar">
          Volume
        </span>
        <span role="columnheader" className="pmb-ar pmb-c-closes">
          Closes In
        </span>
        <span role="columnheader" />
      </div>
      {list.map((market) => (
        <MarketListRow key={market.id} market={market} />
      ))}
    </div>
  );
}

function sharePosition(position: Position) {
  openShare({
    marketId: position.marketId,
    mode: "pos",
    pick: { outcomeId: position.outcomeId, side: position.side },
  });
}

export function PositionsStrip() {
  const host = usePredictHost();
  usePredict("tick", "positions");
  if (!positions.length) {
    return null;
  }
  return (
    <section className="pmb-posec" aria-label="Your Positions">
      <div className="pmb-sec-h">
        <h2 className="pmb-sec-t">Your Positions</h2>
        <span className="pmb-sec-n num">{positions.length}</span>
      </div>
      <div className="pmb-posrow pm-scrollx">
        {positions.map((position, i) => {
          const info = positionInfo(position);
          return (
            <button
              key={position.marketId + "|" + position.outcomeId + "|" + position.side}
              type="button"
              className="pmb-pos pm-card"
              data-open={position.marketId}
              onClick={() => openMarket(host, position.marketId)}
            >
              <MarketIcon market={info.market} size={32} />
              <span className="pmb-pos-m">
                <span className="pmb-pos-q">{info.market.q}</span>
                <span className="pmb-pos-s">
                  <span className={position.side === "no" ? "pm-dn" : "pm-up"}>{info.label}</span>
                  <span className="num">{formatShares(position.shares) + " Shares"}</span>
                </span>
              </span>
              <span
                className="pmb-pos-sh"
                role="button"
                tabIndex={0}
                aria-label="Share Position"
                data-pshare={position.marketId + "|" + position.outcomeId + "|" + position.side}
                onClick={(event) => {
                  event.stopPropagation();
                  sharePosition(position);
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    event.stopPropagation();
                    sharePosition(position);
                  }
                }}
              >
                <Icon name="share" size={16} />
              </span>
              <span className="pmb-pos-r">
                <span className="pmb-pos-v num" data-pos-v={i}>
                  {formatUsd(info.value)}
                </span>
                <span
                  className={"pmb-pos-p num " + (info.pnl < 0 ? "pm-dn" : "pm-up")}
                  data-pos-p={i}
                >
                  {formatSignedUsd(info.pnl)}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
