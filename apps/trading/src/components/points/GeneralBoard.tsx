import { SnapshotButton } from "@/components/common/SnapshotButton";
import { BoardPager } from "@/components/points/BoardPager";
import { TraderCell } from "@/components/points/TraderCell";
import { YOUR_HANDLE } from "@/data/points";
import type { TerminalViewModel } from "@/terminal/types";

/** Every trader ranked by total points, searchable and sortable by source. */
export function GeneralBoard({ vm }: { vm: TerminalViewModel }) {
  const board = vm.pts.gen;
  return (
    <section className="mw-card snap-card pt-card pt-full pt-gen pt-c-all" data-snap="points-general">
      <div className="mw-card-h pt-flat-h">
        <div>
          <h2>{board.title}</h2>
          <p>{board.sub}</p>
        </div>
        <div className="mw-card-a">
          <label className="search pt-search">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              strokeWidth="1.8"
              strokeLinecap="round"
              aria-hidden="true"
              style={{ fill: "none", stroke: "currentColor" }}
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <input
              type="text"
              placeholder="Search Traders"
              aria-label="Search Traders"
              value={board.q}
              onChange={board.onQ}
            />
          </label>
          <SnapshotButton onClick={vm.mw?.snap} />
        </div>
      </div>
      <div className="pt-table num" role="table" aria-label="General Leaderboard">
        <div className="pt-tr pt-th" role="row">
          <span>#</span>
          <span>Trader</span>
          {board.heads.map((head, index) => (
            <button key={index} type="button" className={head.cls} onClick={head.pick}>
              {head.label}
              <i aria-hidden="true">{head.arrow}</i>
            </button>
          ))}
        </div>
        {board.rows.map((row, index) => (
          <div key={index} className={row.cls} role="row">
            <span className="pt-rk">{row.rk}</span>
            <TraderCell avatar={row.av} name={row.name} />
            <span>{row.c0}</span>
            <span>{row.c1}</span>
            <span className="pt-v">{row.total}</span>
          </div>
        ))}
        {board.empty ? <div className="pt-empty">No Traders Found</div> : null}
        <div className="pt-tr pt-you" role="row">
          <span className="pt-rk">{board.you.rk}</span>
          <TraderCell avatar={vm.pfp} name={YOUR_HANDLE} isYou />
          <span>{board.you.c0}</span>
          <span>{board.you.c1}</span>
          <span className="pt-v">{board.you.total}</span>
        </div>
      </div>
      <BoardPager period={board.per} pager={board.pager} />
    </section>
  );
}
