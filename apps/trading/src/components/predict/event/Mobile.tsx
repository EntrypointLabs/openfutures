import { useEffect, useEffectEvent, useMemo, useState } from "react";
import { CATEGORY_LABEL } from "@/predict/data";
import { marketNews } from "@/predict/event";
import {
  formatCents,
  formatDelta,
  formatNumber,
  formatPct,
  formatSignedUsd,
  formatVolume,
} from "@/predict/format";
import { useSnapshot } from "@/predict/hooks";
import {
  findOutcome,
  focusOutcome,
  openTicket,
  on,
  orderBook,
  positionInfo,
  positionsFor,
  sideLabel,
  timeLeft,
} from "@/predict/store";
import type { Market } from "@/predict/types";
import { Icon } from "../icons";
import { MarketIcon, OutcomeIcon } from "../MarketIcon";
import { sharePosition } from "./Sections";

/** The phone header of a market page: what it asks, the leading chance and the time left. */
export function PhoneHeader({ market }: { market: Market }) {
  const multi = market.type === "multi";
  // The outcome that led when the page opened stays the headline for the whole visit.
  const [lead] = useState(() =>
    multi ? market.outcomes.slice().sort((a, b) => b.p - a.p)[0] : market.outcomes[0],
  );
  const closesIn = useSnapshot(() => timeLeft(market), "clock");
  const subject = multi ? lead.name : market.focusName || sideLabel(market, "yes");
  const change = (
    <>
      <span className={lead.d < 0 ? "pm-dn" : "pm-up"}>
        <Icon name={lead.d < 0 ? "down" : "up"} size={11} />
        {" " + formatDelta(lead.d) + " pts"}
      </span>
      {" in the past day"}
    </>
  );
  return (
    <header className="pmh pmh-k">
      <div className="pmh-eye">
        <MarketIcon market={market} size={32} />
        <span>{CATEGORY_LABEL[market.cat] || "Markets"}</span>
        {market.live ? <span className="pm-live">{market.live.label}</span> : null}
        {market.live?.score ? <span className="num pmh-sc">{market.live.score}</span> : null}
      </div>
      <h1 className="pmh-kt">{market.q}</h1>
      {multi ? (
        <>
          <span hidden data-hp="">
            {formatPct(lead.p)}
          </span>
          <span hidden data-hd="">
            {change}
          </span>
          <span hidden data-hc="">
            {closesIn}
          </span>
        </>
      ) : (
        <>
          <div className="pmh-two">
            <div>
              <span>{subject + " Chance"}</span>
              <b className="num" data-hp="">
                {formatPct(lead.p)}
              </b>
            </div>
            <div>
              <span>{market.live ? "Time Left" : "Closes In"}</span>
              <b className="num" data-hc="">
                {closesIn}
              </b>
            </div>
          </div>
          <p className="pmh-chg num" data-hd="">
            {change}
          </p>
        </>
      )}
      <span hidden data-hv="">
        {formatVolume(market.vol)}
      </span>
    </header>
  );
}

export function PhonePositions({ market }: { market: Market }) {
  const held = positionsFor(market.id);
  return (
    <section className="pme-sec pmx-pos" hidden={!held.length}>
      {held.length ? (
        <h2 className="pmx-h">
          Open Positions <span className="num">{held.length}</span>
        </h2>
      ) : null}
      {held.map((position, i) => {
        const info = positionInfo(position);
        const outcome = findOutcome(market, position.outcomeId);
        const up = info.pnl >= 0;
        const sell = () =>
          openTicket({
            marketId: market.id,
            outcomeId: position.outcomeId,
            side: position.side,
            action: "sell",
          });
        return (
          <div
            key={position.outcomeId + position.side}
            className="pmx-p"
            role="button"
            tabIndex={0}
            data-pi={i}
            onClick={sell}
          >
            {(market.type === "multi" && (
              <OutcomeIcon market={market} outcome={outcome} size={44} />
            )) || <MarketIcon market={market} size={44} />}
            <span className="pmx-p-m">
              <b>{market.type === "multi" ? outcome.name : market.focusName || "This Market"}</b>
              <span className="pmx-tags">
                <em className={position.side === "yes" ? "is-yes" : "is-no"}>
                  {sideLabel(market, position.side)}
                </em>
                <span className="num">{formatNumber(Math.round(position.shares)) + " Shares"}</span>
              </span>
            </span>
            <span className={"pmx-p-r num " + (up ? "pm-up" : "pm-dn")}>
              <b>{formatSignedUsd(info.pnl)}</b>
              <span>
                <Icon name={up ? "up" : "down"} size={10} />
                {Math.abs(info.pnlPct).toFixed(2) + "%"}
              </span>
            </span>
            <button
              type="button"
              className="pmx-sh"
              aria-label="Share Position"
              data-pshare={market.id + "|" + position.outcomeId + "|" + position.side}
              onClick={(event) => {
                event.stopPropagation();
                sharePosition(position);
              }}
            >
              <Icon name="share" size={16} />
            </button>
          </div>
        );
      })}
    </section>
  );
}

/**
 * The book only follows price ticks while it is the visible tab and its outcome menu is shut;
 * otherwise it keeps showing the prices from when it was last drawn.
 */
function PhoneBook({
  market,
  initialOutcomeId,
  live,
}: {
  market: Market;
  initialOutcomeId: string;
  live: boolean;
}) {
  const [outcomeId, setOutcomeId] = useState(initialOutcomeId);
  const [menu, setMenu] = useState(false);
  const [frame, setFrame] = useState(0);
  const redraw = useEffectEvent((ids: string[]) => {
    if (live && !menu && ids.includes(market.id)) {
      setFrame((n) => n + 1);
    }
  });
  useEffect(() => on("tick", (ids) => redraw(ids)), []);

  useEffect(() => {
    if (!menu) {
      return;
    }
    const onClick = (event: MouseEvent) => {
      if (!(event.target as Element).closest?.(".pmx-dd")) {
        setMenu(false);
      }
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [menu]);

  return useMemo(() => {
    const binary = market.type === "binary";
    const book = orderBook(market, outcomeId, "yes");
    const depth = Math.min(8, book.asks.length, book.bids.length);
    let largest = 1;
    for (let i = 0; i < depth; i++) {
      largest = Math.max(
        largest,
        book.asks[i].sz * book.asks[i].p,
        book.bids[i].sz * book.bids[i].p,
      );
    }
    const current = findOutcome(market, outcomeId);
    return (
      <>
        {binary ? null : (
          <div className="pmx-dd">
            <button
              type="button"
              className="pmx-ddb"
              data-dd=""
              aria-haspopup="listbox"
              aria-expanded={menu}
              onClick={() => setMenu(!menu)}
            >
              <OutcomeIcon market={market} outcome={current} size={22} />
              <span className="pmx-ddn">{current.name}</span>
              <span className="num pmx-ddp">{formatPct(current.p)}</span>
              <Icon name="chevDown" size={16} />
            </button>
            {menu ? (
              <div className="pmx-ddm" role="listbox">
                {market.outcomes.map((outcome) => (
                  <button
                    key={outcome.id}
                    type="button"
                    role="option"
                    aria-selected={outcome.id === outcomeId}
                    className={outcome.id === outcomeId ? "is-on" : ""}
                    data-oc={outcome.id}
                    onClick={() => {
                      setOutcomeId(outcome.id);
                      setMenu(false);
                    }}
                  >
                    <OutcomeIcon market={market} outcome={outcome} size={22} />
                    <span className="pmx-ddn">{outcome.name}</span>
                    <span className="num pmx-ddp">{formatPct(outcome.p)}</span>
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        )}
        <div className="pmx-bh">
          <span>Size (USD)</span>
          <span>Bid</span>
          <span>Ask</span>
          <span>Size (USD)</span>
        </div>
        {Array.from({ length: depth }, (_, i) => {
          const bid = book.bids[i];
          const ask = book.asks[i];
          const bidUsd = bid.sz * bid.p;
          const askUsd = ask.sz * ask.p;
          return (
            <div key={i} className="pmx-br num">
              <span>{formatVolume(bidUsd).slice(1)}</span>
              <span className="pmx-bid">
                <i style={{ width: ((bidUsd / largest) * 100).toFixed(1) + "%" }} />
                <b>{formatCents(bid.p)}</b>
              </span>
              <span className="pmx-ask">
                <i style={{ width: ((askUsd / largest) * 100).toFixed(1) + "%" }} />
                <b>{formatCents(ask.p)}</b>
              </span>
              <span>{formatVolume(askUsd).slice(1)}</span>
            </div>
          );
        })}
        <div className="pmx-bf num">
          <span>{"Last " + formatCents(book.last)}</span>
          <span>{"Spread " + formatCents(book.spread)}</span>
        </div>
      </>
    );
  }, [market, outcomeId, menu, frame]);
}

const CARD_TABS = [
  ["book", "Order Book"],
  ["stats", "Stats"],
  ["info", "Info"],
  ["news", "News"],
] as const;
type CardTab = (typeof CARD_TABS)[number][0];

/** The tabbed card that folds the order book, stats, rules and news into one block on phones. */
export function PhoneCard({
  market,
  initialOutcomeId,
  stats,
  info,
}: {
  market: Market;
  initialOutcomeId: string;
  /** Shown under the figures on the Stats tab. */
  stats: React.ReactNode;
  info: React.ReactNode;
}) {
  const [tab, setTab] = useState<CardTab>("book");
  const [news] = useState(() => marketNews(market));
  const [statsFrame, setStatsFrame] = useState(0);
  const redrawStats = useEffectEvent((ids: string[] | null) => {
    if (ids ? ids.includes(market.id) : tab === "stats") {
      setStatsFrame((n) => n + 1);
    }
  });
  useEffect(() => {
    const offTick = on("tick", (ids) => redrawStats(ids));
    const offClock = on("clock", () => redrawStats(null));
    return () => {
      offTick();
      offClock();
    };
  }, []);
  const figures = useMemo((): [string, string][] => {
    const focus = focusOutcome(market);
    return [
      ["Volume", formatVolume(market.vol)],
      ["24h Volume", formatVolume(market.vol24)],
      ["Liquidity", formatVolume(market.liq)],
      ["Traders", formatNumber(market.traders)],
      ["Closes In", timeLeft(market)],
      [
        (market.type === "multi" ? focus.name : market.focusName || sideLabel(market, "yes")) +
          " Chance",
        formatPct(focus.p),
      ],
    ];
  }, [market, statsFrame]);
  return (
    <section className="pme-sec pmx-card">
      <div className="pmx-tabs" role="tablist">
        {CARD_TABS.map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            data-x={id}
            className={id === tab ? "is-on" : undefined}
            aria-selected={id === tab}
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="pmx-pane" data-p="book" hidden={tab !== "book"}>
        <PhoneBook market={market} initialOutcomeId={initialOutcomeId} live={tab === "book"} />
      </div>
      <div className="pmx-pane" data-p="stats" hidden={tab !== "stats"}>
        <dl className="pmx-stats num">
          {figures.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        {stats}
      </div>
      <div className="pmx-pane" data-p="info" hidden={tab !== "info"}>
        {info}
      </div>
      <div className="pmx-pane" data-p="news" hidden={tab !== "news"}>
        <div className="pmx-news">
          {news.map((item) => (
            <article key={item.headline} className="pmx-n">
              <MarketIcon market={market} size={44} />
              <div>
                <b>{item.headline}</b>
                <span>
                  {item.publication + " · "}
                  <span className="num">{item.ago}</span>
                </span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
