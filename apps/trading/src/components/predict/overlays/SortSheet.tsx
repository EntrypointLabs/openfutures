import { useEffect, useRef, useState } from "react";
import { setSort, SORTS } from "@/predict/browse";
import { emit, setSortSheet, ui } from "@/predict/store";
import type { SortId } from "@/predict/types";
import { Icon } from "../icons";
import { useScrollLock } from "./useScrollLock";

const CLOSE_MS = 180;

/** Phone sheet for choosing how the market list is ordered. */
export function SortSheet() {
  const [closing, setClosing] = useState(false);
  const touchStart = useRef<number | null>(null);
  useScrollLock(!closing);

  useEffect(() => {
    if (!closing) {
      return;
    }
    const timer = setTimeout(() => setSortSheet(false), CLOSE_MS);
    return () => clearTimeout(timer);
  }, [closing]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setClosing(true);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const choose = (sort: SortId) => {
    setClosing(true);
    setSort(sort);
    emit("browse");
  };

  return (
    <>
      <button
        type="button"
        className={"pm-backdrop pmb-back" + (closing ? " is-out" : "")}
        aria-label="Close"
        onClick={() => setClosing(true)}
      />
      <div
        className={"pmb-sheet" + (closing ? " is-out" : "")}
        role="dialog"
        aria-modal="true"
        aria-label="Sort By"
        onTouchStart={(event) => {
          touchStart.current = event.touches[0].clientY;
        }}
        onTouchEnd={(event) => {
          if (
            touchStart.current != null &&
            event.changedTouches[0].clientY - touchStart.current > 60
          ) {
            setClosing(true);
          }
          touchStart.current = null;
        }}
      >
        <i className="pmb-grab" aria-hidden="true" />
        <h2 className="pmb-sheet-t">Sort By</h2>
        <div className="pmb-sheet-l" role="listbox">
          {SORTS.map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="option"
              aria-selected={id === ui.browse.sort}
              className={"pmb-sheet-o" + (id === ui.browse.sort ? " is-active" : "")}
              data-sort={id}
              onClick={() => choose(id)}
            >
              <span>{label}</span>
              <Icon name="check" size={20} />
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
