import type { AriaBoolean, TerminalViewModel } from "@/terminal/types";
import { LogoTile } from "@openfutures/ui";

export function HomeHead({ vm }: { vm: TerminalViewModel }) {
  return (
    <header className="hm-head">
      <span className="hm-brand">
        <LogoTile variant="brand" />
        <b>OpenFutures</b>
      </span>
      <span className="hm-head-r">
        <div className="modesw modesw-hm modesw-head" role="group" aria-label="App Mode">
          <button
            type="button"
            className={vm.mode?.spotCls}
            aria-pressed={vm.mode?.spotPressed as AriaBoolean}
            onClick={vm.mode?.setSpot}
          >
            <span className="ms-ic">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                style={{ fill: "none", stroke: "currentColor" }}
              >
                <circle cx="12" cy="12" r="8.5" />
                <path d="M14.6 9.4c-.5-.8-1.5-1.3-2.6-1.3-1.5 0-2.6.8-2.6 1.9 0 2.6 5.3 1.3 5.3 4 0 1.1-1.2 1.9-2.7 1.9-1.2 0-2.2-.5-2.7-1.3M12 6.6v1.5M12 15.9v1.5" />
              </svg>
            </span>
            Spot
          </button>
          <button
            type="button"
            className={vm.mode?.perpsCls}
            aria-pressed={vm.mode?.perpsPressed as AriaBoolean}
            onClick={vm.mode?.setPerps}
          >
            <span className="ms-ic">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                style={{ fill: "none", stroke: "currentColor" }}
              >
                <path d="M7 4v16M17 4v16" />
                <rect x="4.5" y="8" width="5" height="7" rx="1" />
                <rect x="14.5" y="6" width="5" height="9" rx="1" />
              </svg>
            </span>
            Perps
          </button>
        </div>
      </span>
    </header>
  );
}
