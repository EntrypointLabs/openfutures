import { HomeSearchRow } from "@/components/home/HomeSearchRow";
import { ListEmpty, MarketRow, type MarketRowData } from "@/components/home/ListRows";
import type { TerminalViewModel } from "@/terminal/types";

export function HomeSheet({ vm }: { vm: TerminalViewModel }) {
  return (
    <div className="hm-sheet">
      <span className="hm-grab" aria-hidden="true" />
      <HomeSearchRow vm={vm} />
      {vm.home?.vMarkets ? (
        <section className="hm-markets" aria-label="Markets">
          <div className="pills hm-pills" role="group" aria-label="Filter Markets">
            {(vm.home?.filters || []).map((filter: any, index: number) => (
              <button
                key={index}
                type="button"
                className={filter?.cls}
                aria-pressed={filter?.pressed}
                onClick={filter?.pick}
              >
                {filter?.label}
                <span className="pill-count">{filter?.count}</span>
              </button>
            ))}
          </div>
          <div className="hm-list pc-list">
            {(vm.home?.rows || []).map((row: MarketRowData, index: number) => (
              <MarketRow key={index} row={row} suffix={vm.sfx} venueTitles />
            ))}
            {vm.home?.empty ? (
              <ListEmpty title={vm.home?.emptyText}>{vm.home?.emptySub}</ListEmpty>
            ) : null}
          </div>
          {vm.home?.hasMore ? (
            <button type="button" className="hm-all" onClick={vm.home?.showAll}>
              {vm.home?.moreText}
            </button>
          ) : null}
        </section>
      ) : null}
    </div>
  );
}
