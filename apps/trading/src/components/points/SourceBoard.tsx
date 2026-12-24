import { InfoTip } from "@/components/common/InfoTip";
import { SnapshotButton } from "@/components/common/SnapshotButton";
import { BoardPager } from "@/components/points/BoardPager";
import { TraderCell } from "@/components/points/TraderCell";
import { YOUR_HANDLE } from "@/data/points";
import type { TerminalViewModel } from "@/terminal/types";

type Board = TerminalViewModel["pts"]["boards"][number];

/** Leaderboard for one points source, with the signed-in trader pinned as the last row. */
export function SourceBoard({ vm, board }: { vm: TerminalViewModel; board: Board }) {
  return (
    <section className={`mw-card snap-card pt-card pt-c-${board.key}`} data-snap="points-weekly">
      <div className="mw-card-h pt-flat-h">
        <h2 className="h-i">
          {board.title}
          <InfoTip tip={board.help} />
        </h2>
        <SnapshotButton onClick={vm.mw?.snap} />
      </div>
      <div className="pt-table num" role="table" aria-label={board.title}>
        <div className="pt-tr pt-th" role="row">
          <span>#</span>
          <span>{board.who}</span>
          <span>{board.unit}</span>
        </div>
        {board.rows.map((row, index) => (
          <div key={index} className={row.cls} role="row">
            <span className="pt-rk">{row.num}</span>
            <TraderCell avatar={row.av} name={row.name} />
            <span className="pt-v">{row.score}</span>
          </div>
        ))}
        <div className="pt-tr pt-you" role="row">
          <span className="pt-rk">{board.rank}</span>
          <TraderCell avatar={vm.pfp} name={YOUR_HANDLE} isYou />
          <span className="pt-v">{board.score}</span>
        </div>
      </div>
      <BoardPager period={board.per} pager={board.pager} />
    </section>
  );
}
