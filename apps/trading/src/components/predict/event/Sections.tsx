import { useState } from "react";
import {
  bookRows,
  recentActivity,
  relatedMarkets,
  sampleComments,
  topHolders,
} from "@/predict/event";
import {
  formatCents,
  formatNumber,
  formatPct,
  formatSignedUsd,
  formatUsd,
  formatVolume,
} from "@/predict/format";
import { openMarket } from "@/predict/navigation";
import {
  findOutcome,
  findSource,
  focusOutcome,
  openShare,
  positionInfo,
  positionsFor,
  sideLabel,
} from "@/predict/store";
import type { Market, Outcome, Position, Side } from "@/predict/types";
import { usePredictHost } from "../host";
import { Icon } from "../icons";
import { MarketIcon, SourceIcon, TraderAvatar } from "../MarketIcon";
import { EventDelta } from "./parts";

export function OrderBookPanel({
  market,
  outcomeId,
  side,
  inline,
  onSide,
}: {
  market: Market;
  outcomeId: string;
  side: Side;
  inline: boolean;
  onSide: (side: Side) => void;
}) {
  const rows = bookRows(market, outcomeId, side);
  return (
    <div className={"pme-book" + (inline ? " is-inline" : "")} data-book={outcomeId}>
      <div className="pme-book-h">
        {inline ? <h3 className="pme-h3">Order Book</h3> : <h2 className="pme-h2">Order Book</h2>}
        <div className="pm-seg" role="tablist">
          {(["yes", "no"] as const).map((option) => (
            <button
              key={option}
              type="button"
              data-act="bookside"
              data-side={option}
              className={side === option ? "is-active" : undefined}
              onClick={(event) => {
                event.stopPropagation();
                onSide(option);
              }}
            >
              {"Trade " + sideLabel(market, option)}
            </button>
          ))}
        </div>
      </div>
      <div className="pme-book-cols">
        <span>Price</span>
        <span>Shares</span>
        <span>Total</span>
      </div>
      <div className="pme-book-body" data-bookbody="">
        {rows.asks.map((row, i) => (
          <BookLine key={"a" + i} row={row} />
        ))}
        <div className="pme-bk-mid">
          <span>
            Last <b className="num">{rows.last}</b>
          </span>
          <span>
            Spread <b className="num">{rows.spread}</b>
          </span>
        </div>
        {rows.bids.map((row, i) => (
          <BookLine key={"b" + i} row={row} />
        ))}
      </div>
    </div>
  );
}

function BookLine({ row }: { row: ReturnType<typeof bookRows>["asks"][number] }) {
  return (
    <div className={"pme-bk is-" + row.kind}>
      <i style={{ width: row.depth }} />
      <span className="num">{row.price}</span>
      <span className="num">{row.shares}</span>
      <span className="num">{row.total}</span>
    </div>
  );
}

export function RulesSection({ market, moved }: { market: Market; moved?: boolean }) {
  const [open, setOpen] = useState(false);
  const source = findSource(market.source) || { id: "", name: "Source", sub: "" };
  return (
    <section className={"pme-sec pme-rules" + (moved ? " pmx-moved" : "")} data-rules="">
      <h2 className="pme-h2">Rules</h2>
      <p className="pme-rules-t">{market.rules}</p>
      <dl className="pme-dl">
        <div className="pme-dl-r">
          <dt>Resolution Source</dt>
          <dd>
            <span className="pme-srcrow">
              <SourceIcon source={source} size={28} />
              <span>
                <span>{source.name}</span>
                <small>{source.sub}</small>
              </span>
            </span>
          </dd>
        </div>
        <div className="pme-dl-r">
          <dt>Closes</dt>
          <dd>
            <span>{market.closesLabel}</span>
          </dd>
        </div>
        <div className="pme-dl-r">
          <dt>Volume</dt>
          <dd>
            <span className="num" data-b="vol">
              {formatVolume(market.vol)}
            </span>
          </dd>
        </div>
        <div className="pme-dl-r">
          <dt>Liquidity</dt>
          <dd>
            <span className="num">{formatVolume(market.liq)}</span>
          </dd>
        </div>
        <div className="pme-dl-r">
          <dt>Traders</dt>
          <dd>
            <span className="num">{formatNumber(market.traders)}</span>
          </dd>
        </div>
      </dl>
      <div className={"pme-disc" + (open ? " is-open" : "")}>
        <button
          type="button"
          className="pme-disc-b"
          data-act="disc"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          <span>How Resolution Works</span>
          <Icon name="chevDown" size={16} />
        </button>
        <div className="pme-disc-c" hidden={!open}>
          <p>
            {"When the market closes, the result is read straight from " +
              source.name +
              " (" +
              source.sub +
              "). No one votes on the outcome and there is no manual review step."}
          </p>
          <p>
            Winning shares pay out $1.00 each and losing shares pay $0.00. Payouts are credited to
            your balance automatically, usually within a few minutes of the source publishing its
            final value.
          </p>
        </div>
      </div>
    </section>
  );
}

function ActivityPanel({ market }: { market: Market }) {
  // Past trades are listed as they were when the tab was opened.
  const [rows] = useState(() => recentActivity(market));
  const binary = market.type === "binary";
  return (
    <div className="pme-acts-l">
      <div className="pme-act is-head">
        <span>Trader</span>
        <span>Trade</span>
        <span>Shares</span>
        <span>Price</span>
        <span>Time</span>
      </div>
      {rows.map((row, i) => (
        <div key={i} className="pme-act">
          <span className="pme-act-u">
            <TraderAvatar handle={row.handle} />
            <span>{row.handle}</span>
          </span>
          <span className="pme-act-s">
            {row.bought ? "Bought " : "Sold "}
            <b className={row.side === "yes" ? "pm-up" : "pm-dn"}>{sideLabel(market, row.side)}</b>
            {binary ? null : <span className="pme-act-o">{row.outcome.name}</span>}
          </span>
          <span className="num pme-act-n">
            {row.shares}
            <small> Shares</small>
          </span>
          <span className="num pme-act-p">{row.price}</span>
          <span className="num pme-act-t">{row.ago}</span>
        </div>
      ))}
    </div>
  );
}

function HoldersPanel({ market, outcome }: { market: Market; outcome: Outcome }) {
  const column = (side: Side) => (
    <div className="pme-hold-c">
      <div className="pme-hold-h">
        <b className={side === "yes" ? "pm-up" : "pm-dn"}>{sideLabel(market, side) + " Holders"}</b>
        <span>Shares</span>
      </div>
      {topHolders(market, outcome, side).map((holder, i) => (
        <div key={holder.handle} className="pme-hold">
          <span className="num pme-hold-i">{i + 1}</span>
          <TraderAvatar handle={holder.handle} />
          <span className="pme-hold-n">{holder.handle}</span>
          <span className="num pme-hold-s">{holder.shares}</span>
        </div>
      ))}
    </div>
  );
  return (
    <>
      {market.type === "binary" ? null : (
        <p className="pme-hold-o">
          Holders Of <b>{outcome.name}</b>
        </p>
      )}
      <div className="pme-holds">
        {column("yes")}
        {column("no")}
      </div>
    </>
  );
}

function CommentsPanel({ market }: { market: Market }) {
  return (
    <>
      <div className="pme-cm-in">
        <input type="text" placeholder="Add a Comment" aria-label="Add a Comment" disabled />
        <button type="button" className="pm-btn" disabled>
          Post
        </button>
      </div>
      {sampleComments(market).map((comment) => (
        <div key={comment.handle} className="pme-cm">
          <TraderAvatar handle={comment.handle} />
          <div className="pme-cm-b">
            <div className="pme-cm-h">
              <b>{comment.handle}</b>
              <span className="num">{comment.ago}</span>
            </div>
            <p>{comment.text}</p>
          </div>
        </div>
      ))}
    </>
  );
}

const DETAIL_TABS = [
  ["activity", "Activity"],
  ["holders", "Top Holders"],
  ["comments", "Comments"],
] as const;
export type DetailTab = (typeof DETAIL_TABS)[number][0];

export function DetailTabs({
  market,
  outcome,
  moved,
}: {
  market: Market;
  /** The outcome whose holders are listed. */
  outcome: Outcome;
  moved?: boolean;
}) {
  const [tab, setTab] = useState<DetailTab>("activity");
  const [opened, setOpened] = useState(0);
  return (
    <section className={"pme-sec pme-tabsec" + (moved ? " pmx-moved" : "")}>
      <div className="pme-tabs pm-scrollx" role="tablist">
        {DETAIL_TABS.map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            data-act="tab"
            data-tab={id}
            className={id === tab ? "is-active" : undefined}
            aria-selected={id === tab ? "true" : opened ? "false" : undefined}
            onClick={() => {
              setTab(id);
              setOpened(opened + 1);
            }}
          >
            {label}
            {id === "comments" ? <span className="num pme-tab-c">5</span> : null}
          </button>
        ))}
      </div>
      <div className="pme-panel" data-panel="" data-tab={tab}>
        {tab === "holders" ? (
          <HoldersPanel market={market} outcome={outcome} />
        ) : tab === "comments" ? (
          <CommentsPanel market={market} />
        ) : (
          <ActivityPanel key={opened} market={market} />
        )}
      </div>
    </section>
  );
}

export function RelatedMarkets({ market }: { market: Market }) {
  const host = usePredictHost();
  // Chosen once per visit; only each market's chance keeps updating.
  const [related] = useState(() =>
    relatedMarkets(market).map((other) => {
      const outcome = focusOutcome(other);
      return { market: other, outcome, volume: formatVolume(other.vol), change: outcome.d };
    }),
  );
  return (
    <section className="pme-sec pme-rel">
      <h2 className="pme-h2">Related Markets</h2>
      <div className="pme-rel-l">
        {related.map(({ market: other, outcome, volume, change }) => (
          <button
            key={other.id}
            type="button"
            className="pme-rel-r"
            data-act="open"
            data-id={other.id}
            onClick={() => openMarket(host, other.id)}
          >
            <MarketIcon market={other} size={36} />
            <span className="pme-rel-q">
              <b>{other.q}</b>
              <small>
                {other.type === "multi" ? outcome.name + ", " : ""}
                <span className="num">{volume}</span> Vol
              </small>
            </span>
            <span className="pme-rel-n">
              <span className="num pme-rel-p" data-rel={other.id}>
                {formatPct(outcome.p)}
              </span>
              <EventDelta change={change} />
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}

export function sharePosition(position: Position) {
  openShare({
    marketId: position.marketId,
    mode: "pos",
    pick: { outcomeId: position.outcomeId, side: position.side },
  });
}

/** The trader's holdings in this market; hidden when there are none. */
export function PositionBox({
  market,
  placement,
  onSell,
}: {
  market: Market;
  placement: "is-inline" | "is-rail";
  onSell: (position: Position) => void;
}) {
  const held = positionsFor(market.id);
  return (
    <div className={"pme-pos " + placement} data-pos="" hidden={!held.length}>
      {held.length ? <h3 className="pme-h3">Your Position</h3> : null}
      {held.map((position, i) => {
        const info = positionInfo(position);
        return (
          <div key={position.outcomeId + position.side} className="pme-pos-i">
            <div className="pme-pos-t">
              <b className={position.side === "yes" ? "pm-up" : "pm-dn"}>{info.label}</b>
              <span className="pme-pos-a">
                <button
                  type="button"
                  className="pm-btn is-icon pme-pos-sh"
                  aria-label="Share Position"
                  data-pshare={market.id + "|" + position.outcomeId + "|" + position.side}
                  onClick={() => sharePosition(position)}
                >
                  <Icon name="share" size={16} />
                </button>
                <button
                  type="button"
                  className="pm-btn pme-pos-sell"
                  data-act="sell"
                  data-i={i}
                  onClick={() => onSell(position)}
                >
                  Sell
                </button>
              </span>
            </div>
            <dl className="pme-pos-g">
              <div>
                <dt>Shares</dt>
                <dd className="num">
                  {formatNumber(position.shares, position.shares % 1 ? 1 : 0)}
                </dd>
              </div>
              <div>
                <dt>Avg Price</dt>
                <dd className="num">{formatCents(position.avg)}</dd>
              </div>
              <div>
                <dt>Value</dt>
                <dd className="num">{formatUsd(info.value)}</dd>
              </div>
              <div>
                <dt>P&amp;L</dt>
                <dd className={"num " + (info.pnl < 0 ? "pm-dn" : "pm-up")}>
                  {formatSignedUsd(info.pnl) + " "}
                  <small>
                    {(info.pnl < 0 ? "-" : "+") + Math.abs(info.pnlPct).toFixed(1) + "%"}
                  </small>
                </dd>
              </div>
            </dl>
          </div>
        );
      })}
    </div>
  );
}

export function outcomeOf(market: Market, id: string) {
  return findOutcome(market, id);
}
