import type { MouseEvent, ReactNode } from "react";
import { formatCents, formatDelta, formatPct, formatVolume } from "@/predict/format";
import { useFlash, usePredict, useSnapshot } from "@/predict/hooks";
import { isMobileViewport, openMarket } from "@/predict/navigation";
import { openTicket, priceOf, sideLabel, timeLeft, toggleWatch, watched } from "@/predict/store";
import type { Market, Outcome, Side } from "@/predict/types";
import { usePredictHost } from "../host";
import { Icon } from "../icons";

function bindKey(market: Market, outcome: Outcome, side?: Side) {
  return market.id + "|" + outcome.id + (side ? "|" + side : "");
}

export function Chance({
  market,
  outcome,
  className = "",
}: {
  market: Market;
  outcome: Outcome;
  className?: string;
}) {
  const text = formatPct(outcome.p);
  const flash = useFlash(text, outcome.p, (previous) => (outcome.p >= previous ? "up" : "down"));
  return (
    <span
      key={flash.count}
      className={"num " + className + flash.className}
      data-pct={bindKey(market, outcome)}
      data-v={outcome.p}
      onAnimationEnd={flash.clear}
    >
      {text}
    </span>
  );
}

export function Delta({ market, outcome }: { market: Market; outcome: Outcome }) {
  const rounded = Math.round(outcome.d * 10) / 10;
  return (
    <span
      className={"pm-delta" + (rounded > 0 ? " is-up" : rounded < 0 ? " is-down" : "")}
      data-delta={bindKey(market, outcome)}
    >
      {rounded > 0 ? (
        <Icon name="up" size={10} />
      ) : rounded < 0 ? (
        <Icon name="down" size={10} />
      ) : null}
      <span className="num">{formatDelta(rounded)}</span>
    </span>
  );
}

export function Cents({ market, outcome, side }: { market: Market; outcome: Outcome; side: Side }) {
  return (
    <span className="num" data-cents={bindKey(market, outcome, side)}>
      {formatCents(priceOf(market, outcome.id, side))}
    </span>
  );
}

export function Volume({ market }: { market: Market }) {
  return (
    <span className="num" data-vol={market.id}>
      {formatVolume(market.vol)}
    </span>
  );
}

/** Counts down once a second while the predictions page is on screen. */
export function TimeLeft({ market }: { market: Market }) {
  const text = useSnapshot(() => timeLeft(market), "clock");
  return (
    <span className="num" data-closes={market.id}>
      {text}
    </span>
  );
}

export function ClosesBadge({ market }: { market: Market }) {
  return (
    <span className="pmb-closes">
      <Icon name="clock" size={14} />
      <TimeLeft market={market} />
    </span>
  );
}

/** On phones a Yes or No button opens the trade ticket; elsewhere it opens the market page. */
export function useTradeAction() {
  const host = usePredictHost();
  return (market: Market, outcome: Outcome, side: Side) => {
    const target = { marketId: market.id, outcomeId: outcome.id, side };
    if (isMobileViewport()) {
      openTicket(target);
    } else {
      openMarket(host, market.id, { outcomeId: outcome.id, side });
    }
  };
}

export function YesNoButton({
  market,
  outcome,
  side,
  className,
  children,
}: {
  market: Market;
  outcome: Outcome;
  side: Side;
  className?: string;
  children: ReactNode;
}) {
  const trade = useTradeAction();
  return (
    <button
      type="button"
      className={"pm-yn is-" + side + (className ? " " + className : "")}
      data-act="trade"
      data-m={market.id}
      data-o={outcome.id}
      data-side={side}
      onClick={(event) => {
        event.stopPropagation();
        trade(market, outcome, side);
      }}
    >
      {children}
    </button>
  );
}

export function BuyPair({ market, outcome }: { market: Market; outcome: Outcome }) {
  return (
    <div className="pmb-buy">
      <YesNoButton market={market} outcome={outcome} side="yes">
        {"Buy " + sideLabel(market, "yes") + " "}
        <Cents market={market} outcome={outcome} side="yes" />
      </YesNoButton>
      <YesNoButton market={market} outcome={outcome} side="no">
        {"Buy " + sideLabel(market, "no") + " "}
        <Cents market={market} outcome={outcome} side="no" />
      </YesNoButton>
    </div>
  );
}

export function WatchStar({ market }: { market: Market }) {
  usePredict("watch");
  const on = !!watched[market.id];
  return (
    <button
      type="button"
      className={"pmb-star" + (on ? " is-on" : "")}
      data-act="watch"
      data-m={market.id}
      aria-pressed={on}
      aria-label="Save Market"
      onClick={(event: MouseEvent) => {
        event.stopPropagation();
        toggleWatch(market.id);
      }}
    >
      <Icon name="star" size={16} />
    </button>
  );
}

export function LiveLine({ market }: { market: Market }) {
  if (!market.live) {
    return null;
  }
  return (
    <>
      <span className="pm-live">{market.live.label}</span>
      {market.live.score ? <span className="pmb-score num">{market.live.score}</span> : null}
    </>
  );
}
