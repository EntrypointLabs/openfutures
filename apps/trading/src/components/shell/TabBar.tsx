import type { ReactNode } from "react";
import type { TerminalViewModel } from "@/terminal/types";

function TabIcon({ children }: { children: ReactNode }) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{ fill: "none", stroke: "currentColor" }}
    >
      {children}
    </svg>
  );
}

export function TabBar({ vm }: { vm: TerminalViewModel }) {
  const tabs = vm.mt.tabs;
  return (
    <nav className={vm.tabbarCls} aria-label="App">
      <button type="button" className={tabs.explore} onClick={vm.mt.goExplore}>
        <TabIcon>
          <circle cx="12" cy="12" r="9" />
          <path d="m15.5 8.5-2 5-5 2 2-5z" />
        </TabIcon>
        Explore
      </button>
      <button type="button" className={tabs.predict} data-pm-tab="1" onClick={vm.mt.goPredict}>
        <TabIcon>
          <path d="M4 19V5" />
          <path d="M4 19h16" />
          <path d="m7.5 14 3.5-4 3 2.5L19 7" />
        </TabIcon>
        Predictions
      </button>
      <button type="button" className={tabs.positions} onClick={vm.mt.goPositions}>
        <TabIcon>
          <path d="m12 3 9 5-9 5-9-5 9-5z" />
          <path d="m3 13 9 5 9-5" />
        </TabIcon>
        Positions<span className="tb-count">{vm.tbCount}</span>
      </button>
      <button type="button" className={tabs.activity} onClick={vm.mt.goActivity}>
        <TabIcon>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </TabIcon>
        Activity
      </button>
      <button type="button" className={tabs.watchlist} onClick={vm.mt.goWatchlist}>
        <TabIcon>
          <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" />
        </TabIcon>
        Watchlist
      </button>
      <button
        type="button"
        className={tabs.profile}
        aria-label="Profile and Settings"
        onClick={vm.goProfile}
      >
        <span className="tb-av">
          <img src={vm.pfp} alt="" />
        </span>
        Profile
      </button>
      <button type="button" className="tb-srch" aria-label="Search" onClick={vm.predict.openSearch}>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <circle cx="10.5" cy="10.5" r="6.5" />
          <path d="m20.5 20.5-5.2-5.2" />
        </svg>
      </button>
    </nav>
  );
}
