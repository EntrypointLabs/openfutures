import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { CATEGORY_LABEL } from "@/predict/data";
import {
  formatAgo,
  formatCents,
  formatDelta,
  formatNumber,
  formatPct,
  formatSignedUsd,
  formatUsd,
  formatVolume,
} from "@/predict/format";
import { usePredict, useSnapshot } from "@/predict/hooks";
import { openMarket, type PredictHost } from "@/predict/navigation";
import {
  focusName,
  SEARCH_TABS,
  searchCounts,
  searchSections,
  sourceName,
  type Expanded,
  type HostSearchData,
  type HostSearchRow,
  type SearchItem,
  type SearchTab,
  type SelectableItem,
} from "@/predict/search";
import { eventVersion, focusOutcome, positionInfo, positions, timeLeft } from "@/predict/store";
import type { Market, Outcome, Position, Source } from "@/predict/types";
import { Icon, type IconName } from "../icons";
import { MarketIcon, SourceIcon } from "../MarketIcon";
import { useScrollLock } from "./useScrollLock";

const TITLE = "Search Markets, Predictions and Positions";
const NOTHING_EXPANDED: Expanded = { m: false, s: false, p: false, a: false, tp: false };

interface Criteria {
  query: string;
  tab: SearchTab;
  expanded: Expanded;
}

function Dot() {
  return <i className="pms-dot">·</i>;
}

function ClosesIn({ market }: { market: Market }) {
  return useSnapshot(() => timeLeft(market), "clock");
}

function ChangeBadge({ outcome }: { outcome: Outcome }) {
  const up = outcome.d >= 0;
  return (
    <span className={"pms-dl " + (up ? "is-up" : "is-down")}>
      <Icon name={up ? "up" : "down"} size={16} />
      <span className="num">{formatDelta(outcome.d)}</span>
    </span>
  );
}

interface RowProps {
  index: number;
  selected: boolean;
  onActivate: () => void;
}

function rowClass(base: string, selected: boolean) {
  return "pms-row " + base + (selected ? " is-sel" : "");
}

function MarketRow({
  market,
  nested,
  ticked,
  index,
  selected,
  onActivate,
}: RowProps & { market: Market; nested?: boolean; ticked: boolean }) {
  const outcome = focusOutcome(market);
  const subtitle = [CATEGORY_LABEL[market.cat] || "", sourceName(market), focusName(market)].filter(
    Boolean,
  );
  return (
    <button
      type="button"
      className={rowClass("is-m" + (nested ? " is-sub" : ""), selected)}
      role="option"
      data-i={index}
      data-m={market.id}
      aria-selected={selected}
      onClick={onActivate}
    >
      <MarketIcon market={market} size={36} />
      <span className="pms-main">
        <span className="pms-t">
          {market.q + (market.live ? " " : "")}
          {market.live ? <span className="pms-lv">{market.live.label}</span> : null}
        </span>
        <span className="pms-s">
          {subtitle.map((part, i) => [i ? <Dot key={"d" + i} /> : null, part])}
        </span>
        <span className="pms-meta num">
          <span data-c="vol">{formatVolume(market.vol)}</span>
          <Dot />
          {"Closes "}
          <span data-c="cl">
            <ClosesIn market={market} />
          </span>
        </span>
      </span>
      <span className="pms-c is-ch">
        <b className="num" data-c="ch">
          {formatPct(outcome.p)}
        </b>
        <span data-c="dl" data-v={ticked ? String(outcome.d) : undefined}>
          <ChangeBadge outcome={outcome} />
        </span>
      </span>
      <span className="pms-c is-wide num" data-c="vol">
        {formatVolume(market.vol)}
      </span>
      <span className="pms-c is-wide num" data-c="cl">
        <ClosesIn market={market} />
      </span>
    </button>
  );
}

function SourceRow({ source, index, selected, onActivate }: RowProps & { source: Source }) {
  return (
    <button
      type="button"
      className={rowClass("is-s", selected)}
      role="option"
      data-i={index}
      data-s={source.id}
      aria-selected={selected}
      onClick={onActivate}
    >
      <SourceIcon source={source} size={36} />
      <span className="pms-main">
        <span className="pms-t">{source.name}</span>
        <span className="pms-s">{source.sub}</span>
        <span className="pms-meta num">
          {source.markets + (source.markets === 1 ? " Market" : " Markets")}
        </span>
      </span>
      <span className="pms-c is-wide num">{source.markets}</span>
      <span className="pms-c is-wide num" data-c="ago">
        {formatAgo(source.read)}
      </span>
      <span className="pms-c is-wide num" data-c="svol">
        {formatVolume(source.vol)}
      </span>
      <span className="pms-c is-two">
        <span className="num" data-c="svol">
          {formatVolume(source.vol)}
        </span>
        <small className="num" data-c="ago">
          {formatAgo(source.read)}
        </small>
      </span>
    </button>
  );
}

function PositionRow({ position, index, selected, onActivate }: RowProps & { position: Position }) {
  const info = positionInfo(position);
  const shares = formatNumber(Math.round(position.shares));
  return (
    <button
      type="button"
      className={rowClass("is-p", selected)}
      role="option"
      data-i={index}
      data-p={positions.indexOf(position)}
      aria-selected={selected}
      onClick={onActivate}
    >
      <MarketIcon market={info.market} size={36} />
      <span className="pms-main">
        <span className="pms-t">{info.market.q}</span>
        <span className="pms-s num">
          {info.label}
          <Dot />
          {"Avg " + formatCents(position.avg)}
        </span>
        <span className="pms-meta num">{shares + " Shares"}</span>
      </span>
      <span className="pms-c is-pl">
        <b className={"num " + (info.pnl < 0 ? "is-down" : "is-up")} data-c="pnl">
          {formatSignedUsd(info.pnl)}
        </b>
        <small className="num" data-c="val">
          {formatUsd(info.value)}
        </small>
      </span>
      <span className="pms-c is-wide num">{shares}</span>
      <span className="pms-c is-wide num" data-c="val">
        {formatUsd(info.value)}
      </span>
    </button>
  );
}

function HostRow({
  row,
  position,
  index,
  selected,
  onActivate,
}: RowProps & { row: HostSearchRow; position: boolean }) {
  const direction = (value: string | undefined) =>
    value === "down" ? "is-down" : value === "up" ? "is-up" : "";
  return (
    <button
      type="button"
      className={rowClass("is-m is-host", selected)}
      role="option"
      data-i={index}
      aria-selected={selected}
      onClick={onActivate}
    >
      <span className="pm-ic pms-hl" style={{ width: 36, height: 36 }}>
        <img className="logo" alt="" src={row.logo || ""} />
      </span>
      <span className="pms-main">
        <span className="pms-t">
          {row.title + (row.hasTag && row.tag ? " " : "")}
          {row.hasTag && row.tag ? <span className="pms-tag num">{row.tag}</span> : null}
        </span>
        <span className="pms-s">{row.sub || ""}</span>
        <span className="pms-meta num">{position ? row.c2 + " · " + row.c3 : row.c2 + " Vol"}</span>
      </span>
      <span className="pms-c is-ch">
        <b className={"num " + (position ? (row.c1Cls === "down" ? "is-down" : "is-up") : "")}>
          {row.c1}
        </b>
        <span className={"pms-dl num " + direction(row.c1subCls)}>{row.c1sub || ""}</span>
      </span>
      <span className="pms-c is-wide num">{row.c2}</span>
      <span className="pms-c is-wide num">{row.c3}</span>
    </button>
  );
}

function Results({
  found,
  query,
  tab,
  selected,
  onActivate,
  onMore,
}: {
  found: ReturnType<typeof searchSections>;
  query: string;
  tab: SearchTab;
  selected: number;
  onActivate: (item: SelectableItem) => void;
  onMore: (key: keyof Expanded) => void;
}) {
  usePredict("tick");
  const [ticksAtStart] = useState(() => eventVersion("tick"));
  const ticked = eventVersion("tick") !== ticksAtStart;

  if (!found.sections.length) {
    const tabLabel = SEARCH_TABS.find((entry) => entry[0] === tab)![1];
    return (
      <div className="pms-empty">
        <b>{'No Results for "' + (query.trim() || tabLabel) + '"'}</b>
        <span>Try a Market, an Asset or a Resolution Source</span>
      </div>
    );
  }
  const row = (item: SearchItem) => {
    if (item.kind === "g") {
      return (
        <div key={"g" + item.source.id} className="pms-grp">
          <span className="pms-ht">
            {"Settles " + item.count + (item.count === 1 ? " Market" : " Markets")}
          </span>
          <span className="pms-hc is-first">Chance</span>
          <span className="pms-hc">Volume</span>
          <span className="pms-hc">Closes</span>
        </div>
      );
    }
    const common = {
      key: item.index,
      index: item.index,
      selected: item.index === selected,
      onActivate: () => onActivate(item),
    };
    if (item.kind === "m") {
      return <MarketRow {...common} market={item.market} nested={item.nested} ticked={ticked} />;
    }
    if (item.kind === "s") {
      return <SourceRow {...common} source={item.source} />;
    }
    if (item.kind === "p") {
      return <PositionRow {...common} position={item.position} />;
    }
    return <HostRow {...common} row={item.row} position={item.kind === "tp"} />;
  };
  return found.sections.map((section) => (
    <section key={section.kind} className={"pms-sec is-" + section.kind}>
      <div className="pms-head">
        <span className="pms-ht">{section.title}</span>
        {section.heads.map((head, i) => (
          <span key={head} className={"pms-hc" + (i === 0 ? " is-first" : "")}>
            {head}
          </span>
        ))}
      </div>
      <div role="listbox" aria-label={section.title}>
        {section.items.map(row)}
      </div>
      {section.more ? (
        <button
          type="button"
          className="pms-more"
          data-more={section.kind}
          onClick={() => onMore(section.kind)}
        >
          Show All <span className="num">{section.more}</span>
        </button>
      ) : null}
    </section>
  ));
}

export function Search({
  host,
  hostData,
  predictionsFirst,
  onClose,
}: {
  host: PredictHost;
  hostData: HostSearchData;
  predictionsFirst: boolean;
  onClose: () => void;
}) {
  usePredict("positions");
  const [openedFirst] = useState(predictionsFirst);
  // Results are worked out when the query, tab or list length changes, not on every price tick.
  const find = (criteria: Criteria, version: number) => ({
    ...criteria,
    version,
    hostRows: hostData,
    found: searchSections({ ...criteria, host: hostData, predictionsFirst: openedFirst }),
  });
  const [search, setSearch] = useState(() =>
    find({ query: "", tab: "all", expanded: NOTHING_EXPANDED }, 0),
  );
  const [selected, setSelected] = useState(0);
  const [shownPositions, setShownPositions] = useState(positions.length);
  const panelRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const scroll = useRef<"top" | "keep" | "selection">("top");
  useScrollLock(true);
  const { query, tab, expanded, found } = search;
  const rows = found.rows;

  const update = (change: Partial<Criteria>, keepScroll: boolean) => {
    scroll.current = keepScroll ? "keep" : "top";
    setSearch(find({ query, tab, expanded, ...change }, search.version + 1));
  };
  if (shownPositions !== positions.length) {
    setShownPositions(positions.length);
    update({}, true);
  }

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    inputRef.current?.focus({ preventScroll: true });
    return () => {
      if (previous?.isConnected) {
        previous.focus({ preventScroll: true });
      }
    };
  }, []);

  useLayoutEffect(() => {
    const body = bodyRef.current;
    if (!body) {
      return;
    }
    if (scroll.current === "top") {
      body.scrollTop = 0;
    } else if (scroll.current === "selection") {
      if (selected === 0) {
        body.scrollTop = 0;
      } else {
        body.querySelector(".pms-row.is-sel")?.scrollIntoView({ block: "nearest" });
      }
    }
    scroll.current = "keep";
  }, [search.version, selected]);

  const changeQuery = (next: string, write = true) => {
    if (write && inputRef.current) {
      inputRef.current.value = next;
    }
    setSelected(0);
    update({ query: next }, false);
  };
  const changeTab = (next: SearchTab) => {
    setSelected(0);
    update({ tab: next }, false);
    requestAnimationFrame(() =>
      panelRef.current
        ?.querySelector(".pms-tab.is-active")
        ?.scrollIntoView({ block: "nearest", inline: "nearest" }),
    );
  };
  const activate = (item: SelectableItem | undefined) => {
    if (!item) {
      return;
    }
    if (item.kind === "s") {
      changeQuery(item.source.name);
      inputRef.current?.focus();
      return;
    }
    onClose();
    if (item.kind === "a" || item.kind === "tp") {
      item.row.open?.();
    } else if (item.kind === "m") {
      openMarket(host, item.market.id);
    } else if (item.kind === "p") {
      openMarket(host, item.position.marketId, {
        outcomeId: item.position.outcomeId,
        side: item.position.side,
      });
    }
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const panel = panelRef.current;
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        onClose();
      } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        const count = rows.length;
        if (count) {
          scroll.current = "selection";
          setSelected(
            (current) =>
              (Math.min(current, count - 1) + (event.key === "ArrowDown" ? 1 : -1) + count) % count,
          );
        }
      } else if (event.key === "Enter") {
        const target = event.target as Element | null;
        if (target?.closest?.(".pms-tab,.pms-more,.pms-x,.pms-back,.pms-cancel")) {
          return;
        }
        event.preventDefault();
        activate(rows[Math.min(selected, rows.length - 1)]);
      } else if (event.key === "Tab" && panel) {
        const focusable = Array.from(
          panel.querySelectorAll<HTMLElement>("input,button:not(.pms-row)"),
        ).filter((element) => element.offsetParent !== null);
        if (!focusable.length) {
          return;
        }
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const active = document.activeElement;
        if (!panel.contains(active)) {
          event.preventDefault();
          first.focus();
        } else if (event.shiftKey && active === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && active === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey, true);
    return () => document.removeEventListener("keydown", onKey, true);
  });

  const counts = searchCounts(search.hostRows);
  const shownSelection = Math.max(0, Math.min(selected, rows.length - 1));

  return (
    <>
      <button
        type="button"
        className="pm-backdrop pms-bd"
        tabIndex={-1}
        aria-label="Close Search"
        onClick={onClose}
      />
      <div
        className={"pms" + (query ? " has-q" : "")}
        role="dialog"
        aria-modal="true"
        aria-label={TITLE}
        ref={panelRef}
      >
        <div className="pms-top">
          <button type="button" className="pms-back" aria-label="Back" onClick={onClose}>
            <Icon name="back" size={22} />
          </button>
          <span className="pms-si">
            <Icon name="search" size={20} />
          </span>
          <input
            className="pms-in"
            type="text"
            inputMode="search"
            enterKeyHint="search"
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            placeholder={TITLE}
            aria-label={TITLE}
            ref={inputRef}
            onChange={(event) => changeQuery(event.target.value, false)}
          />
          <button
            type="button"
            className="pms-clear"
            aria-label="Clear Search"
            onClick={() => {
              changeQuery("");
              inputRef.current?.focus();
            }}
          >
            <Icon name="close" size={16} />
          </button>
          <button type="button" className="pms-x" aria-label="Close" onClick={onClose}>
            <Icon name="close" size={20} />
          </button>
          <button type="button" className="pms-cancel" onClick={onClose}>
            Cancel
          </button>
        </div>
        <div className="pms-tabs pm-scrollx" role="tablist">
          {SEARCH_TABS.map(([id, label, icon]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              className={"pms-tab" + (tab === id ? " is-active" : "")}
              data-tab={id}
              onClick={() => changeTab(id)}
            >
              <Icon name={icon as IconName} size={16} />
              <span>{label}</span>
              <span className="pms-n num">{counts[id]}</span>
            </button>
          ))}
        </div>
        <div className="pms-body" ref={bodyRef}>
          <Results
            key={search.version}
            found={found}
            query={query}
            tab={tab}
            selected={shownSelection}
            onActivate={activate}
            onMore={(key) => {
              update({ expanded: { ...expanded, [key]: true } }, true);
              inputRef.current?.focus({ preventScroll: true });
            }}
          />
        </div>
        <div className="pms-foot">
          <span className="pms-keys">
            <kbd>Esc</kbd>
            <span>Close</span>
            <kbd>↵</kbd>
            <span>Open</span>
            <kbd>↑</kbd>
            <kbd>↓</kbd>
            <span>Move</span>
          </span>
          <span className="pms-hint">
            Type a source like "Spotify" or "Pyth" to see every market it settles
          </span>
        </div>
      </div>
    </>
  );
}
