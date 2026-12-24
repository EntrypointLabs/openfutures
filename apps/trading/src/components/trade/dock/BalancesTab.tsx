import { Fragment } from "react";
import type { TerminalViewModel } from "@/terminal/types";

export function BalancesTab({ vm }: { vm: TerminalViewModel }) {
  return (
    <>
      <div className="dt dt-bal num" role="table" aria-label="Balances">
        <div className="dt-row dt-head" role="row">
          <div role="columnheader">Asset</div>
          <div role="columnheader">Amount</div>
          <div role="columnheader">Value (USD)</div>
          <div role="columnheader">Available</div>
          <div role="columnheader">In Margin (USD)</div>
          <div role="columnheader">Unrealized PnL (USD)</div>
        </div>
        {(vm.balances || []).map((balance: any, i: any) => (
          <Fragment key={i}>
            <div className="dt-row" role="row">
              <div role="cell">
                <span className="bl-a">
                  <img className="logo xs" src={balance?.logo} alt="" />
                  <b>{balance?.asset}</b>
                </span>
              </div>
              <div role="cell">{balance?.amount}</div>
              <div role="cell">{balance?.value}</div>
              <div role="cell">{balance?.avail}</div>
              <div role="cell">{balance?.used}</div>
              <div role="cell" className={balance?.upnlCls}>
                {balance?.upnl}
              </div>
            </div>
          </Fragment>
        ))}
      </div>
    </>
  );
}
