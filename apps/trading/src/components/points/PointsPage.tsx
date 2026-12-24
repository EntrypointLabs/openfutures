import { InfoTip } from "@/components/common/InfoTip";
import { GeneralBoard } from "@/components/points/GeneralBoard";
import { PointsSummary } from "@/components/points/PointsSummary";
import { SourceBoard } from "@/components/points/SourceBoard";
import type { TerminalViewModel } from "@/terminal/types";

/** Points: weekly scores from trading and referrals, and the leaderboards they feed. */
export function PointsPage({ vm }: { vm: TerminalViewModel }) {
  const pts = vm.pts;
  return (
    <section className="page page-pts" aria-label="Points">
      <div className="page-inner pt">
        <header className="page-head wh pt-head">
          <div>
            <h1 className="h-i">
              Points
              <InfoTip tip="Earn weekly scores by trading and referring traders. Scores convert to points at midnight UTC every Sunday." />
            </h1>
            <p className="feed num pt-line">{pts.weekLine}</p>
          </div>
        </header>
        <PointsSummary vm={vm} />
        <div className="ttg pt-tabs" role="tablist" aria-label="Leaderboard">
          {pts.tabs.map((tab, index) => (
            <button
              key={index}
              type="button"
              role="tab"
              className={tab.cls}
              aria-selected={tab.pressed === "true"}
              onClick={tab.pick}
            >
              <span className="ms-ic" aria-hidden="true">
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{ fill: "none", stroke: "currentColor" }}
                >
                  <path d={tab.ic} />
                </svg>
              </span>
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
        <div className="pt-boards" data-tab={pts.tab}>
          <div className="pt-sec-h pt-c-trading pt-c-ref">
            <h2>
              {pts.boardsTitle}
              <InfoTip tip="Scores add up through the week and reset to zero once they convert into points." />
            </h2>
          </div>
          {pts.boards.map((board) => (
            <SourceBoard key={board.key} vm={vm} board={board} />
          ))}
          <div className="pt-sec-h pt-gap pt-c-all">
            <h2>
              General Leaderboard
              <InfoTip tip="Every trader ranked by total points across all sources. Search a name, pick a week, or sort any column. Rank always follows total." />
            </h2>
          </div>
          <GeneralBoard vm={vm} />
        </div>
      </div>
    </section>
  );
}
