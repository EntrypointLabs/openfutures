import { Fragment } from "react";
import type { TerminalViewModel } from "@/terminal/types";

export function OrderHistoryTab({ vm }: { vm: TerminalViewModel }) {
  return (
    <>
      <div className="dt dt-oh num" role="table" aria-label="Order History">
        <div className="dt-row dt-head" role="row">
          <div role="columnheader">Time</div>
          <div role="columnheader">Market</div>
          <div role="columnheader">Venue</div>
          <div role="columnheader">Type</div>
          <div role="columnheader">Side</div>
          <div role="columnheader">Price</div>
          <div role="columnheader">Amount</div>
          <div role="columnheader">Filled</div>
          <div role="columnheader">Status</div>
        </div>
        {(vm.orderHist || []).map((order: any, i: any) => (
          <Fragment key={i}>
            <div className="dt-row" role="row">
              <div role="cell">{order?.time}</div>
              <div role="cell">
                <div className="mcell">
                  <img className="logo xs" src={order?.logo} alt="" />
                  <b>
                    {order?.sym}
                    {vm.sfx}
                  </b>
                </div>
              </div>
              <div role="cell">
                <span className="vcell">
                  <img className="logo xxs" src={order?.venueLogo} data-venue="1" alt="" />
                  {order?.venueName}
                </span>
              </div>
              <div role="cell">{order?.type}</div>
              <div role="cell">
                <span className={`side ${order?.sideCls ?? ""}`}>{order?.sideLabel}</span>
              </div>
              <div role="cell">{order?.price}</div>
              <div role="cell">{order?.amount}</div>
              <div role="cell">{order?.filled}</div>
              <div role="cell">
                <span className={order?.statusCls}>{order?.status}</span>
              </div>
            </div>
          </Fragment>
        ))}
      </div>
    </>
  );
}
