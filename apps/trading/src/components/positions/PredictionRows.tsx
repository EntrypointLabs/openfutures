import { ListEmpty } from "@/components/home/ListRows";
import { MarketIcon } from "@/components/predict/MarketIcon";
import type { PredictionRow } from "@/terminal/phone/predictions";

export function PredictionRows({
  sectionCls,
  rows,
  empty,
  onOpen,
}: {
  sectionCls: string;
  rows: PredictionRow[];
  empty: { title: string; sub: string } | null;
  onOpen: (marketId: string) => () => void;
}) {
  return (
    <section className={`hm-markets pmx-sec ${sectionCls}`}>
      <div className="hm-list pc-list">
        {empty ? (
          <ListEmpty title={empty.title}>{empty.sub}</ListEmpty>
        ) : (
          rows.map((row, index) => (
            <button
              key={index}
              type="button"
              className="hm-row pmx-row"
              data-open={row.market.id}
              onClick={onOpen(row.market.id)}
            >
              <span className="av">
                <MarketIcon market={row.market} size={44} />
              </span>
              <span className="hm-id">
                <b className="hm-t2">
                  <span className="hm-tk">{row.market.q}</span>
                </b>
                <small>
                  <span className={`dir ${row.chipCls}`}>{row.chip}</span>
                  <span className="hm-vn2 num">{row.sub}</span>
                </small>
              </span>
              <span className="hm-px num">
                <b className={row.tone}>{row.big}</b>
                <small className={row.tone || "muted"}>{row.small}</small>
              </span>
            </button>
          ))
        )}
      </div>
    </section>
  );
}
