import { InfoTip } from "@/components/common/InfoTip";
import { RateChart } from "@/components/points/RateChart";
import type { TerminalViewModel } from "@/terminal/types";

const stroke = { fill: "none", stroke: "currentColor" } as const;

/** This week's progress, the trader's scores, rank and points, and their points per day. */
export function PointsSummary({ vm }: { vm: TerminalViewModel }) {
  const pts = vm.pts;
  return (
    <section className="mw-card pth" aria-label="Your Points">
      <header className="pth-h">
        <div className="pth-wk-t">
          <h2 className="h-i">
            {"Week "}
            {pts.weekNo}
            <InfoTip tip="Scores build as you trade and refer traders. They convert to points every Sunday at 00:00 UTC, when 500,000 points are shared across all traders by score." />
          </h2>
          <span className="num">{pts.range}</span>
        </div>
        <div className="pth-left num">
          <span>Converts In</span>
          <b>{pts.left}</b>
        </div>
      </header>
      <div
        className="pth-prog"
        role="progressbar"
        aria-label="Week Progress"
        aria-valuenow={Number(pts.prog)}
      >
        <i style={{ width: pts.prog + "%" }} />
      </div>
      <div className="pth-kpis num">
        <div className="pth-k">
          <span className="pth-l">Trading Score</span>
          <b>{pts.trd}</b>
          <div className="pth-f">
            <button type="button" className="btn sm" onClick={pts.goTrade}>
              Trade
            </button>
          </div>
        </div>
        <div className="pth-k">
          <span className="pth-l">Referral Score</span>
          <b>{pts.ref}</b>
          <div className="pth-f">
            <button type="button" className="btn sm" onClick={pts.copyRef}>
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                style={stroke}
              >
                <rect x="9" y="9" width="11" height="11" rx="2" />
                <path d="M5 15V5a1 1 0 0 1 1-1h10" />
              </svg>
              <span className="pth-full">Copy Referral Code</span>
              <span className="pth-short">Copy Code</span>
            </button>
          </div>
        </div>
        <div className="pth-k">
          <span className="pth-l">Overall Rank</span>
          <b>
            {pts.rk}
            <small>
              {"of "}
              {pts.rkOf}
            </small>
          </b>
          <div className="pth-f">
            <button type="button" className="btn sm pth-bd" onClick={pts.goBoard}>
              Leaderboard
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                style={stroke}
              >
                <path d="m9 6 6 6-6 6" />
              </svg>
            </button>
          </div>
        </div>
        <div className="pth-k">
          <span className="pth-l">
            Total Points
            <InfoTip tip={pts.totTip} />
          </span>
          <b>{pts.total}</b>
          <div className="pth-f">
            <span className="pth-sub">{pts.lastWk}</span>
          </div>
        </div>
      </div>
      <div className="pth-ch">
        <div className="pth-ch-h">
          <h3 className="h-i">
            Points Per Day
            <InfoTip tip="Points you earn each day across all sources. Days in the current week are estimates until they convert on Sunday. Dashed lines mark each weekly conversion." />
          </h3>
          <span className="pth-chg num">
            <b className={pts.chgCls}>{pts.chg}</b>
            {" vs prior 7 days"}
          </span>
        </div>
        {pts.rate.has ? <RateChart rate={pts.rate} /> : null}
      </div>
    </section>
  );
}
