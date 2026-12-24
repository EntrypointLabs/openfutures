import { Fragment } from "react";
import type { TerminalViewModel } from "@/terminal/types";

export function FundingHistoryTab({ vm }: { vm: TerminalViewModel }) {
  return (
    <>
      <div className="dt dt-fund num" role="table" aria-label="Funding History">
        <div className="dt-row dt-head" role="row">
          <div role="columnheader">Time</div>
          <div role="columnheader">Market</div>
          <div role="columnheader">Venue</div>
          <div role="columnheader">Position</div>
          <div role="columnheader">Rate, 1h</div>
          <div role="columnheader">Payment</div>
        </div>
        {(vm.fundHist || []).map((payment: any, i: any) => (
          <Fragment key={i}>
            <div className="dt-row" role="row">
              <div role="cell">{payment?.time}</div>
              <div role="cell">
                <div className="mcell">
                  <img className="logo xs" src={payment?.logo} alt="" />
                  <b>{payment?.sym}-PERP</b>
                </div>
              </div>
              <div role="cell">
                <span className="vcell">
                  <img className="logo xxs" src={payment?.venueLogo} data-venue="1" alt="" />
                  {payment?.venueName}
                </span>
              </div>
              <div role="cell">
                <span className={`side ${payment?.sideCls ?? ""}`}>{payment?.sideLabel}</span>{" "}
                {payment?.size}
              </div>
              <div role="cell">{payment?.rate}</div>
              <div role="cell" className={payment?.payCls}>
                {payment?.pay}
              </div>
            </div>
          </Fragment>
        ))}
      </div>
    </>
  );
}
