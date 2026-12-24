import { Fragment } from "react";
import type { TerminalViewModel } from "@/terminal/types";

export function HoldingsTab({ vm }: { vm: TerminalViewModel }) {
  return (
    <>
      {vm.hasHold ? (
        <>
          <div className="dt dt-hold num" role="table" aria-label="Holdings">
            <div className="dt-row dt-head" role="row">
              <div role="columnheader">Asset</div>
              <div role="columnheader">Amount</div>
              <div role="columnheader">Avg Cost (USD)</div>
              <div role="columnheader">Price (USD)</div>
              <div role="columnheader">Value (USD)</div>
              <div role="columnheader">Unrealized PnL (USD)</div>
              <div role="columnheader">
                <span className="sr">Actions</span>
              </div>
            </div>
            {(vm.holdings || []).map((holding: any, i: any) => (
              <Fragment key={i}>
                <div className="dt-row" role="row">
                  <div role="cell">
                    <div className="mcell">
                      <img className="logo sm" src={holding?.logo} alt="" />
                      <div>
                        <b>{holding?.sym}</b>
                        <small>{holding?.name}</small>
                      </div>
                    </div>
                  </div>
                  <div role="cell">{holding?.qtyN}</div>
                  <div role="cell">{holding?.avgN}</div>
                  <div role="cell">{holding?.pxN}</div>
                  <div role="cell">{holding?.valN}</div>
                  <div role="cell">
                    <div className="pnl">
                      <b className={holding?.pnlCls}>{holding?.pnlN}</b>
                      <small className={holding?.pnlCls}>{holding?.pctText}</small>
                    </div>
                  </div>
                  <div role="cell">
                    <span className="row-actions">
                      <button type="button" className="mini" onClick={holding?.buy}>
                        Buy
                      </button>
                      <button type="button" className="mini" onClick={holding?.sell}>
                        Sell
                      </button>
                    </span>
                  </div>
                </div>
              </Fragment>
            ))}
          </div>
        </>
      ) : null}
      {vm.noHold ? (
        <>
          <div className="dock-empty">
            <b>No Holdings Yet</b>
            <span>Assets you buy in Spot show up here.</span>
          </div>
        </>
      ) : null}
    </>
  );
}
