import { EnvSwitch } from "@/components/developers/shell/EnvSwitch";
import { InfoTip } from "@/components/common/InfoTip";
import { Icon } from "@/components/developers/Icon";
import type { DevelopersViewModel } from "@/terminal/developers/viewModel";

/** Phone header: back, app name, environment switch and a scrolling page strip. */
export function MobileTop({ dev }: { dev: DevelopersViewModel }) {
  return (
    <header className="dv-mtop">
      <div className="dv-mtop-r1">
        <button
          type="button"
          className="btn btn-icon sm dv-mback"
          aria-label="Back to OpenFutures"
          onClick={dev.exit}
        >
          <Icon stroke="1.8" join d="M10 7 5 12l5 5M5 12h14" />
        </button>
        <span className="dv-app-i sm">{dev.appInit}</span>
        <b className="dv-mapp">{dev.app}</b>
        <EnvSwitch dev={dev} small />
      </div>
      <nav className="dv-mnav" aria-label="Sections">
        {dev.flat.map((flatItem, index) => (
          <button
            key={index}
            type="button"
            className={flatItem.cls}
            aria-current={flatItem.cur}
            onClick={flatItem.go}
          >
            {flatItem.label}
            {flatItem.hasBadge ? <em className={flatItem.badgeCls}>{flatItem.badge}</em> : null}
          </button>
        ))}
      </nav>
    </header>
  );
}

/** Banner shown across the console in the test environment. */
export function TestBar() {
  return (
    <div className="dv-testbar">
      <span>
        <i className="dv-dot t" />
        Test Mode
      </span>
      <InfoTip tip="Test data and test keys. Orders fill against simulated books and nothing moves on a venue or chain." />
    </div>
  );
}
