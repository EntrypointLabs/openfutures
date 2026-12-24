import { useEffect, useLayoutEffect, useReducer, useRef, useState } from "react";
import { flushSync } from "react-dom";
import {
  biggestMoves,
  categoryTitle,
  featuredMarkets,
  liveMarkets,
  setCategory,
  setSort,
  SORTS,
  sortedMarkets,
  sortLabel,
} from "@/predict/browse";
import { CATEGORIES } from "@/predict/data";
import { usePredict } from "@/predict/hooks";
import { pageScroller } from "@/predict/navigation";
import { marketsIn, on, positions, setSortSheet, ui } from "@/predict/store";
import type { CategoryId, SortId } from "@/predict/types";
import { Icon, type IconName } from "../icons";
import { buildHeroModel, Hero } from "./Hero";
import { MarketCard, MarketList, PositionsStrip } from "./MarketCard";

function BrowseBody({
  mobile,
  onCategory,
  onSort,
}: {
  mobile: boolean;
  onCategory: (category: CategoryId) => void;
  onSort: (sort: SortId, scrollToList?: boolean) => void;
}) {
  usePredict("tick");
  const [, repaint] = useReducer((count: number) => count + 1, 0);
  const browse = ui.browse;
  // The page is laid out once per visit to a category: ordering and featured picks hold still
  // while prices tick, and only the numbers inside them change.
  const [model] = useState(() => {
    const list = sortedMarkets(marketsIn(browse.cat), browse.sort);
    return {
      list,
      hero: list.length
        ? buildHeroModel(featuredMarkets(browse.cat), liveMarkets(), biggestMoves(), mobile)
        : null,
    };
  });
  const { list, hero } = model;
  const title = categoryTitle(browse.cat);
  const setHero = (index: number) => {
    const count = hero?.featured.length || 1;
    browse.hero = (index + count) % count;
    repaint();
  };
  return (
    <div className="pmb-body pm-wrap">
      {hero ? (
        <Hero
          model={hero}
          mobile={mobile}
          active={browse.hero}
          onHero={setHero}
          onCategory={onCategory}
          onSort={(sort) => onSort(sort, true)}
        />
      ) : null}
      <PositionsStrip />
      <section className="pmb-mk" aria-label={title}>
        <div className="pmb-sec-h">
          <h2 className="pmb-sec-t">{title}</h2>
          <span className="pmb-sec-n num">{list.length}</span>
          <button
            type="button"
            className="pmb-sortm"
            data-act="sheet"
            onClick={() => setSortSheet(true)}
          >
            <Icon name="swap" size={14} />
            <span>{sortLabel(browse.sort)}</span>
          </button>
        </div>
        {!list.length ? (
          <div className="pmb-empty pm-card">
            <Icon name="search" size={24} />
            <p className="pmb-empty-t">No Markets Here Yet</p>
            <p className="pmb-empty-s">
              Nothing is open in this category right now. New markets are added every day.
            </p>
            <button
              type="button"
              className="pm-btn"
              data-cat="all"
              onClick={() => onCategory("all")}
            >
              Browse All Markets
            </button>
          </div>
        ) : browse.view === "list" && !mobile ? (
          <MarketList list={list} />
        ) : (
          <div className="pmb-grid">
            {list.map((market) => (
              <MarketCard key={market.id} market={market} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export function BrowsePage({ mobile, onSearch }: { mobile: boolean; onSearch: () => void }) {
  const browse = ui.browse;
  const [layout, relayout] = useReducer((count: number) => count + 1, 0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [tabsOverflow, setTabsOverflow] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const stripRef = useRef<HTMLElement>(null);
  const tabsRef = useRef<HTMLDivElement>(null);
  const sortRef = useRef<HTMLDivElement>(null);
  const smoothTabs = useRef(false);

  useEffect(() => {
    let had = positions.length > 0;
    return on("positions", () => {
      const has = positions.length > 0;
      if (has !== had) {
        had = has;
        relayout();
      }
    });
  }, []);

  useEffect(() => on("browse", relayout), []);

  useEffect(() => {
    if (mobile) {
      browse.view = "grid";
    }
  }, [mobile, browse]);

  useLayoutEffect(() => {
    const tabs = tabsRef.current;
    if (!tabs) {
      return;
    }
    setTabsOverflow(tabs.scrollWidth > tabs.clientWidth + 1);
    const active = tabs.querySelector<HTMLElement>(".pmb-tab.is-active");
    if (active && tabs.scrollWidth > tabs.clientWidth) {
      const left = Math.max(
        0,
        active.offsetLeft - tabs.offsetLeft - (tabs.clientWidth - active.offsetWidth) / 2,
      );
      if (smoothTabs.current) {
        tabs.scrollTo({ left, behavior: "smooth" });
      } else {
        tabs.scrollLeft = left;
      }
    }
    smoothTabs.current = false;
  }, [layout, mobile]);

  useEffect(() => {
    if (!menuOpen) {
      return;
    }
    const onClick = (event: MouseEvent) => {
      if (!sortRef.current?.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const chooseCategory = (next: CategoryId) => {
    if (next === browse.cat) {
      return;
    }
    smoothTabs.current = true;
    flushSync(() => {
      setCategory(next);
      relayout();
    });
    const scroller = pageScroller();
    const root = rootRef.current;
    const strip = stripRef.current;
    if (!scroller || !root || !strip) {
      return;
    }
    let limit = 0;
    if (mobile) {
      const top = root.querySelector(".pmb-top")!.getBoundingClientRect().bottom;
      limit = Math.max(
        0,
        Math.round(top + scroller.scrollTop - (parseFloat(getComputedStyle(strip).top) || 0)),
      );
    }
    if (scroller.scrollTop > limit) {
      scroller.scrollTop = limit;
    }
  };

  const chooseSort = (sort: SortId, scrollToList?: boolean) => {
    flushSync(() => {
      setSort(sort);
      setMenuOpen(false);
      relayout();
    });
    if (!scrollToList) {
      return;
    }
    const list = rootRef.current?.querySelector(".pmb-mk");
    const scroller = pageScroller();
    const strip = stripRef.current;
    if (list && scroller && strip) {
      scroller.scrollTop +=
        list.getBoundingClientRect().top - strip.getBoundingClientRect().bottom - 16;
    }
  };

  const chooseView = (view: "grid" | "list") => {
    if (view !== browse.view) {
      browse.view = view;
      relayout();
    }
  };

  const liveCount = liveMarkets().length;
  return (
    <div className={"pmb" + (mobile ? " is-mob" : "")} ref={rootRef}>
      <header className="pmb-top">
        <h1 className="pmb-top-t">Predictions</h1>
        <div className="pmb-top-r">
          <button
            type="button"
            className="pmb-ib pmb-top-s"
            data-act="search"
            aria-label="Search Markets And Sources"
            onClick={onSearch}
          >
            <Icon name="search" size={20} />
          </button>
        </div>
      </header>
      <nav className="pmb-strip" aria-label="Categories" ref={stripRef}>
        <div className="pmb-strip-in pm-wrap">
          <div
            className={"pmb-tabs pm-scrollx" + (tabsOverflow ? " is-over" : "")}
            role="tablist"
            ref={tabsRef}
          >
            {CATEGORIES.map((item, i) => [
              i === 3 ? <i key="divider" className="pmb-div" aria-hidden="true" /> : null,
              <button
                key={item.id}
                type="button"
                role="tab"
                className={"pmb-tab" + (item.id === browse.cat ? " is-active" : "")}
                data-cat={item.id}
                aria-selected={item.id === browse.cat}
                onClick={() => chooseCategory(item.id)}
              >
                {item.icon ? <Icon name={item.icon as IconName} size={16} /> : null}
                <span>{item.label}</span>
                {item.id === "live" ? <span className="pmb-tab-n num">{liveCount}</span> : null}
              </button>,
            ])}
          </div>
          <div className="pmb-tools">
            <div className="pmb-sort" ref={sortRef}>
              <button
                type="button"
                className="pmb-sort-b"
                data-act="menu"
                aria-haspopup="listbox"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen(!menuOpen)}
              >
                <span className="pmb-sort-l">Sort</span>
                <span className="pmb-sort-v">{sortLabel(browse.sort)}</span>
                <Icon name="chevDown" size={14} />
              </button>
              <div className="pmb-menu" role="listbox" hidden={!menuOpen}>
                {SORTS.map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    role="option"
                    className={"pmb-opt" + (id === browse.sort ? " is-active" : "")}
                    data-sort={id}
                    aria-selected={id === browse.sort}
                    onClick={() => chooseSort(id)}
                  >
                    <span>{label}</span>
                    <Icon name="check" size={16} />
                  </button>
                ))}
              </div>
            </div>
            <div className="pmb-seg" role="group" aria-label="View">
              {(["grid", "list"] as const).map((view) => (
                <button
                  key={view}
                  type="button"
                  data-vw={view}
                  aria-label={view === "grid" ? "Grid View" : "List View"}
                  className={view === browse.view ? "is-active" : undefined}
                  aria-pressed={view === browse.view}
                  onClick={() => chooseView(view)}
                >
                  <Icon name={view} size={16} />
                </button>
              ))}
            </div>
          </div>
        </div>
      </nav>
      <BrowseBody key={layout} mobile={mobile} onCategory={chooseCategory} onSort={chooseSort} />
    </div>
  );
}
