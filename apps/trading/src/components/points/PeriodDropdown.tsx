import { useRef, type KeyboardEvent } from "react";
import type { PointsViewModel } from "@/terminal/points/viewModel";

type PeriodDropdownModel = PointsViewModel["gen"]["per"];

const stroke = { fill: "none", stroke: "currentColor" } as const;

/** Period picker that sits at the start of a leaderboard's pager. */
export function PeriodDropdown({ dd }: { dd: PeriodDropdownModel }) {
  const buttonRef = useRef<HTMLButtonElement>(null);

  const focusSelected = (menu: HTMLDivElement | null) => {
    if (menu && !menu.contains(document.activeElement)) {
      const options = menu.querySelectorAll<HTMLElement>('[role="option"]');
      (menu.querySelector<HTMLElement>('[aria-selected="true"]') || options[0])?.focus({
        preventScroll: true,
      });
    }
  };

  const onMenuKey = (event: KeyboardEvent<HTMLDivElement>) => {
    const options = Array.from(
      event.currentTarget.querySelectorAll<HTMLElement>('[role="option"]'),
    );
    const current = options.indexOf(document.activeElement as HTMLElement);
    const moves: Record<string, number> = {
      ArrowDown: current + 1,
      ArrowUp: current - 1,
      Home: 0,
      End: options.length - 1,
    };
    if (event.key in moves) {
      event.preventDefault();
      options[(moves[event.key] + options.length) % options.length]?.focus();
    } else if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      dd.close();
      buttonRef.current?.focus();
    } else if (event.key === "Tab") {
      dd.close();
    }
  };

  const pick = (choose: () => void) => () => {
    choose();
    buttonRef.current?.focus({ preventScroll: true });
  };

  return (
    <div className="dd ac-dd">
      <button
        ref={buttonRef}
        type="button"
        className={dd.btnCls}
        aria-haspopup="listbox"
        aria-expanded={dd.open}
        aria-label={dd.label}
        onClick={dd.toggle}
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          style={stroke}
        >
          <path d={dd.ic} />
        </svg>
        <span>{dd.cur}</span>
        <svg
          className="dd-chev"
          width="14"
          height="14"
          viewBox="0 0 24 24"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          style={stroke}
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      {dd.open ? (
        <>
          <button type="button" className="dd-scrim" aria-label="Close" onClick={dd.close} />
          <div
            ref={focusSelected}
            className="dd-menu ac-menu"
            role="listbox"
            aria-label={dd.label}
            onKeyDown={onMenuKey}
          >
            {dd.opts.map((option, index) => (
              <button
                key={index}
                type="button"
                role="option"
                aria-selected={option.sel === "true"}
                className={option.cls}
                onClick={pick(option.pick)}
              >
                <span>{option.label}</span>
                <svg
                  className="dd-tick"
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  style={stroke}
                >
                  <path d="m5 12 5 5 9-10" />
                </svg>
              </button>
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}
