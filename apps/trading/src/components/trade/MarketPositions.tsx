import type { TerminalViewModel } from "@/terminal/types";

export function MarketPositions({ vm }: { vm: TerminalViewModel }) {
  return (
    <section className="m-section flat m-pos" aria-label={vm.mlist?.hereTitle}>
      <div className="m-head">
        <h3>{vm.mlist?.hereTitle}</h3>
        <span className="num">{vm.mlist?.hereCount}</span>
      </div>
      <div className="hm-list m-list-plain pc-list">
        {(vm.mlist?.here || []).map((item: any, index: number) => (
          <button
            key={index}
            type="button"
            className="hm-row"
            aria-haspopup="dialog"
            onClick={item?.details}
          >
            <span className="av">
              <img className="logo" src={item?.logo} alt="" />
              {item?.hasVenue ? (
                <img className="av-badge" src={item?.venueLogo} data-venue="1" alt="" />
              ) : null}
            </span>
            <span className="hm-id">
              <b className="hm-t2">
                <span className="hm-tk">
                  {item?.sym}
                  {item?.sfx}
                </span>
                <span className="lev">{item?.lev}</span>
              </b>
              <small>
                <span className={`dir ${item?.sideCls ?? ""}`}>{item?.side}</span>
              </small>
            </span>
            <span className="hm-px num">
              <b className={item?.pnlCls}>{item?.pnl}</b>
              <small className={item?.pnlCls}>{item?.roeA}</small>
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
