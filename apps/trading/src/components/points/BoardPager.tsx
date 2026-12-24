import { PeriodDropdown } from "@/components/points/PeriodDropdown";
import type { PagerControls } from "@/terminal/points/pager";
import type { PointsViewModel } from "@/terminal/points/viewModel";

function Chevron({ d }: { d: string }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
      style={{ fill: "none", stroke: "currentColor" }}
    >
      <path d={d} />
    </svg>
  );
}

/** A leaderboard's footer: its period picker, the range shown, and the page controls. */
export function BoardPager({
  period,
  pager,
}: {
  period: PointsViewModel["gen"]["per"];
  pager: PagerControls;
}) {
  return (
    <div className="pgx num">
      <span className="ac-tfl">
        <PeriodDropdown dd={period} />
      </span>
      <span className="pgx-t">{pager.text}</span>
      <span className="pgx-c">
        <button
          type="button"
          className="pgx-a"
          aria-label="Previous Page"
          disabled={pager.prevDis}
          onClick={pager.prev}
        >
          <Chevron d="m15 18-6-6 6-6" />
        </button>
        {pager.nums.map((num, index) => (
          <button
            key={index}
            type="button"
            className={num.cls}
            aria-current={num.cur}
            onClick={num.go}
          >
            {num.label}
          </button>
        ))}
        <button
          type="button"
          className="pgx-a"
          aria-label="Next Page"
          disabled={pager.nextDis}
          onClick={pager.next}
        >
          <Chevron d="m9 18 6-6-6-6" />
        </button>
      </span>
    </div>
  );
}
