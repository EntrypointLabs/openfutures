import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { CATEGORY_LABEL } from "@/predict/data";
import { chartLines, RANGE_WORD } from "@/predict/event";
import { formatPct, formatVolume } from "@/predict/format";
import { usePredict, useSnapshot } from "@/predict/hooks";
import { goBack } from "@/predict/navigation";
import {
  findMarket,
  findOutcome,
  findSource,
  openShare,
  openTicket,
  priceSeries,
  timeLeft,
  toggleWatch,
  watched,
} from "@/predict/store";
import type { ChartRange, EventParams, Market, Position, Side } from "@/predict/types";
import { usePredictHost } from "../host";
import { Icon } from "../icons";
import { MarketIcon } from "../MarketIcon";
import { useScrollLock } from "../overlays/useScrollLock";
import { Ticket, type TicketCommand } from "../ticket/Ticket";
import { EventChart } from "./Chart";
import { PhoneCard, PhoneHeader, PhonePositions } from "./Mobile";
import { EventDelta, LiveValue, PickButton } from "./parts";
import { DetailTabs, OrderBookPanel, PositionBox, RelatedMarkets, RulesSection } from "./Sections";

function MissingMarket() {
  const host = usePredictHost();
  return (
    <div className="pme">
      <div className="pm-wrap pme-missing">
        <h1>Market Not Found</h1>
        <p>This market may have closed or moved.</p>
        <button type="button" className="pm-btn" data-act="back" onClick={() => goBack(host)}>
          Back To Predictions
        </button>
      </div>
    </div>
  );
}

function loadSeries(market: Market, lineIds: string[], range: ChartRange) {
  return Object.fromEntries(lineIds.map((id) => [id, priceSeries(market, id, range)]));
}

function MarketPage({
  market,
  params,
  mobile,
}: {
  market: Market;
  params: EventParams;
  mobile: boolean;
}) {
  usePredict("tick", "positions", "watch");
  const host = usePredictHost();
  const binary = market.type === "binary";
  const source = findSource(market.source) || { name: "Source", sub: "" };
  const initialSide: Side = params.side === "no" ? "no" : "yes";
  const [selection, setSelection] = useState(() => ({
    outcomeId: findOutcome(market, params.outcomeId || market.focus).id,
    side: initialSide,
  }));
  const [lines] = useState(() => chartLines(market));
  const [range, setRange] = useState<ChartRange>("1D");
  const [rangeChosen, setRangeChosen] = useState(false);
  const [history, setHistory] = useState(() => loadSeries(market, lines.ids, "1D"));
  const [candles, setCandles] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [openBook, setOpenBook] = useState<string | null>(() =>
    binary ? "yes" : params.outcomeId ? selection.outcomeId : null,
  );
  const [bookSide, setBookSide] = useState<Side>(initialSide);
  const [command, setCommand] = useState<TicketCommand>({ seq: 0, patch: {} });
  const [topbar, setTopbar] = useState({ scrolled: false, title: false });
  const [railTop, setRailTop] = useState<number | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLElement>(null);
  const closesIn = useSnapshot(() => timeLeft(market), "clock");
  useScrollLock(fullscreen);

  // The latest point follows the live price; the rest of the history stays as loaded.
  const series = Object.fromEntries(
    lines.ids.map((id) => [
      id,
      history[id].map((point, i, all) =>
        i === all.length - 1 ? { ...point, p: findOutcome(market, id).p } : point,
      ),
    ]),
  );

  useEffect(() => {
    if (!mobile) {
      return;
    }
    const sync = (first: boolean) => {
      const root = rootRef.current;
      const bar = root?.querySelector(".pme-top");
      const title = root?.querySelector(".pme-q");
      if (!bar || !title) {
        return;
      }
      const next = {
        scrolled: window.scrollY > 4,
        // On arrival the title stays out of the bar; only scrolling brings it in.
        title: !first && title.getBoundingClientRect().bottom < bar.getBoundingClientRect().bottom,
      };
      setTopbar((current) =>
        current.scrolled === next.scrolled && current.title === next.title ? current : next,
      );
    };
    const onScroll = () => sync(false);
    sync(true);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [mobile]);

  useLayoutEffect(() => {
    const rail = railRef.current;
    if (!rail) {
      return;
    }
    const place = () => {
      if (window.innerWidth < 1024) {
        setRailTop(null);
        return;
      }
      const page = rail.closest<HTMLElement>(".page-pm");
      const viewport = page && page.clientHeight ? page.clientHeight : window.innerHeight;
      setRailTop(Math.min(20, viewport - rail.offsetHeight - 20));
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(rail);
    window.addEventListener("resize", place);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", place);
    };
  }, []);

  const sendToTicket = (patch: TicketCommand["patch"]) => {
    setCommand({ seq: command.seq + 1, patch });
  };

  const pick = (outcomeId: string, side: Side) => {
    setSelection({ outcomeId, side });
    const target = { marketId: market.id, outcomeId, side };
    if (mobile) {
      openTicket(target);
      return;
    }
    sendToTicket(target);
    const rail = railRef.current;
    if (window.innerWidth < 1024 && rail) {
      const box = rail.getBoundingClientRect();
      if (box.top < 60 || box.bottom > window.innerHeight) {
        rail.scrollIntoView({ block: "center", behavior: "smooth" });
      }
    }
  };

  const sell = (position: Position) => {
    setSelection({ outcomeId: position.outcomeId, side: position.side });
    const target = {
      marketId: market.id,
      outcomeId: position.outcomeId,
      side: position.side,
      action: "sell" as const,
    };
    if (mobile) {
      openTicket(target);
    } else {
      sendToTicket(target);
    }
  };

  const chooseRange = (next: ChartRange) => {
    setRange(next);
    setRangeChosen(true);
    setHistory(loadSeries(market, lines.ids, next));
  };

  const toggleBook = (outcomeId: string) => {
    if (!binary) {
      setOpenBook(openBook === outcomeId ? null : outcomeId);
    }
  };

  const isWatched = !!watched[market.id];
  const share = () => openShare({ marketId: market.id });
  const yesSeries = series.yes;
  const selected = findOutcome(market, selection.outcomeId);

  const rules = <RulesSection market={market} moved={mobile} />;
  const tabs = <DetailTabs market={market} outcome={selected} moved={mobile} />;
  const phoneBlocks = mobile ? (
    <>
      <PhonePositions market={market} />
      <PhoneCard
        market={market}
        initialOutcomeId={params.outcomeId || findOutcome(market, market.focus).id}
        stats={tabs}
        info={rules}
      />
    </>
  ) : null;

  return (
    <div
      className={
        "pme " + (binary ? "is-binary" : "is-multi") + (mobile ? " pmh-kmode has-pmh" : "")
      }
      ref={rootRef}
    >
      <div
        className={
          "pme-top" + (topbar.scrolled ? " is-scrolled" : "") + (topbar.title ? " is-title" : "")
        }
      >
        <button
          type="button"
          className="pme-tb"
          data-act="back"
          aria-label="Back"
          onClick={() => goBack(host)}
        >
          <Icon name="back" size={22} />
        </button>
        <div className="pme-top-t">
          <span className="pme-top-c">{CATEGORY_LABEL[market.cat] || "Markets"}</span>
          <span className="pme-top-q">{market.q}</span>
        </div>
        <button
          type="button"
          className={"pme-tb pme-watch" + (isWatched ? " is-on" : "")}
          data-act="watch"
          aria-label="Save Market"
          aria-pressed={isWatched}
          onClick={() => toggleWatch(market.id)}
        >
          <Icon name="star" size={20} />
        </button>
        <button
          type="button"
          className="pme-tb"
          data-act="share"
          aria-label="Share Market"
          onClick={share}
        >
          <Icon name="share" size={20} />
        </button>
      </div>
      <div className="pm-wrap">
        <div className="pme-grid">
          {mobile ? <PhoneHeader market={market} /> : null}
          <header className="pme-head">
            <MarketIcon market={market} size={56} />
            <div className="pme-head-t">
              <h1 className="pme-q">{market.q}</h1>
              <div className="pme-meta">
                {market.live ? <span className="pm-live">{market.live.label}</span> : null}
                {market.live?.score ? (
                  <span className="pme-score num">{market.live.score}</span>
                ) : null}
                <span className="pme-meta-i">
                  <Icon name="chart" size={14} />
                  <span>
                    <span className="num" data-b="vol">
                      {formatVolume(market.vol)}
                    </span>
                    {" Vol"}
                  </span>
                </span>
                <span className="pme-meta-i">
                  <Icon name="clock" size={14} />
                  <span>{"Closes " + market.closesLabel}</span>
                  <span className="num pme-count" data-count="">
                    {closesIn}
                  </span>
                </span>
                <button
                  type="button"
                  className="pme-meta-i pme-src"
                  data-act="rules"
                  onClick={() =>
                    rootRef.current
                      ?.querySelector("[data-rules]")
                      ?.scrollIntoView({ block: "start", behavior: "smooth" })
                  }
                >
                  <Icon name="link" size={14} />
                  <span>{source.name}</span>
                </button>
              </div>
            </div>
            <div className="pme-acts">
              <button
                type="button"
                className={"pm-btn is-icon pme-watch" + (isWatched ? " is-on" : "")}
                data-act="watch"
                aria-label="Save Market"
                aria-pressed={isWatched}
                onClick={() => toggleWatch(market.id)}
              >
                <Icon name="star" size={18} />
              </button>
              <button
                type="button"
                className="pm-btn is-icon"
                data-act="share"
                aria-label="Share Market"
                onClick={share}
              >
                <Icon name="share" size={18} />
              </button>
            </div>
          </header>
          {binary ? (
            <div className="pme-headline">
              <div className="pme-chance">
                <LiveValue outcome={market.outcomes[0]} kind="pct" className="pme-chance-n" />
                <span className="pme-chance-w">{market.yesLabel || "Chance"}</span>
              </div>
              <div className="pme-chance-d" data-rdelta="">
                {yesSeries?.length ? (
                  <>
                    <EventDelta
                      change={(yesSeries[yesSeries.length - 1].p - yesSeries[0].p) * 100}
                    />
                    <span className="pme-chance-r">{RANGE_WORD[range]}</span>
                  </>
                ) : null}
              </div>
            </div>
          ) : (
            <div className="pme-headline">
              <div className="pme-legend">
                {lines.ids.map((id) => {
                  const outcome = findOutcome(market, id);
                  return (
                    <span key={id} className="pme-lg">
                      <i className="pme-mk" style={{ background: lines.colorOf[id] }} />
                      <span className="pme-lg-n">{outcome.name}</span>
                      <LiveValue outcome={outcome} kind="pct" className="pme-lg-p" />
                    </span>
                  );
                })}
              </div>
            </div>
          )}
          <PositionBox market={market} placement="is-inline" onSell={sell} />
          <EventChart
            market={market}
            lineIds={lines.ids}
            colorOf={lines.colorOf}
            series={series}
            range={range}
            rangeChosen={rangeChosen}
            candles={candles}
            fullscreen={fullscreen}
            showVolume={mobile}
            onRange={chooseRange}
            onCandles={() => setCandles(!candles)}
            onFullscreen={() => setFullscreen(!fullscreen)}
          />
          {binary ? phoneBlocks : null}
          <aside
            className="pme-rail"
            ref={railRef}
            style={railTop == null ? undefined : { top: railTop + "px" }}
          >
            <div className="pme-ticket" data-ticket="">
              {mobile ? null : (
                <Ticket initial={{ marketId: market.id, ...selection }} command={command} />
              )}
            </div>
            <PositionBox market={market} placement="is-rail" onSell={sell} />
          </aside>
          {binary ? (
            <section className="pme-sec pme-booksec" hidden={mobile}>
              <OrderBookPanel
                market={market}
                outcomeId="yes"
                side={bookSide}
                inline={false}
                onSide={setBookSide}
              />
            </section>
          ) : (
            <section className="pme-sec pme-outs">
              <div className="pme-outs-h">
                <span>Outcome</span>
                <span>Chance</span>
                <span />
              </div>
              {market.outcomes.map((outcome) => {
                const open = openBook === outcome.id;
                const isSelected = selection.outcomeId === outcome.id;
                return (
                  <div
                    key={outcome.id}
                    className={"pme-out" + (isSelected ? " is-sel" : "") + (open ? " is-open" : "")}
                    data-out={outcome.id}
                  >
                    <div
                      className="pme-out-row"
                      data-act="toggle"
                      data-oid={outcome.id}
                      role="button"
                      tabIndex={0}
                      aria-expanded={open}
                      onClick={() => toggleBook(outcome.id)}
                      onKeyDown={(event) => {
                        if (
                          (event.key === "Enter" || event.key === " ") &&
                          event.target === event.currentTarget
                        ) {
                          event.preventDefault();
                          toggleBook(outcome.id);
                        }
                      }}
                    >
                      <div className="pme-out-name">
                        <b>
                          <span>{outcome.name}</span>
                        </b>
                        <span className="num pme-out-vol" data-b={"ovol:" + outcome.id}>
                          {formatVolume(outcome.vol) + " Vol"}
                        </span>
                      </div>
                      <div className="pme-out-pct">
                        <LiveValue outcome={outcome} kind="pct" className="pme-out-p" />
                        <EventDelta change={outcome.d} bind={"delta:" + outcome.id} />
                      </div>
                      <div className="pme-out-btns">
                        {(["yes", "no"] as const).map((side) => (
                          <PickButton
                            key={side}
                            market={market}
                            outcome={outcome}
                            side={side}
                            solid={isSelected && selection.side === side}
                            onPick={pick}
                          />
                        ))}
                      </div>
                      <span className="pme-out-chev">
                        <Icon name="chevDown" size={16} />
                      </span>
                    </div>
                    <div className="pme-out-book" data-bookhost={outcome.id}>
                      {open ? (
                        <OrderBookPanel
                          market={market}
                          outcomeId={outcome.id}
                          side={bookSide}
                          inline
                          onSide={setBookSide}
                        />
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </section>
          )}
          {binary ? null : phoneBlocks}
          {mobile ? null : rules}
          {mobile ? null : tabs}
          <RelatedMarkets market={market} />
        </div>
      </div>
      {binary ? (
        <div className="pme-bar">
          {(["yes", "no"] as const).map((side) => (
            <PickButton
              key={side}
              market={market}
              outcome={market.outcomes[0]}
              side={side}
              solid
              onPick={pick}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function EventPage({ params, mobile }: { params: EventParams; mobile: boolean }) {
  const market = findMarket(params.id);
  return market ? (
    <MarketPage market={market} params={params} mobile={mobile} />
  ) : (
    <MissingMarket />
  );
}
