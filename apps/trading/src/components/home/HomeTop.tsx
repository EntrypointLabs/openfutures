import { HomeHead } from "@/components/home/HomeHead";
import type { TerminalViewModel } from "@/terminal/types";

export function HomeTop({ vm }: { vm: TerminalViewModel }) {
  return (
    <div className="hm-top">
      <HomeHead vm={vm} />
      <div className="hm-bal">
        <div className="hm-bal-top">
          <span>{vm.home?.balLabel}</span>
        </div>
        <p className="hm-eq num">
          <span className="hm-cur">$</span>
          {vm.home?.eqWhole}
          <span className="hm-cents">.{vm.home?.eqCents}</span>
        </p>
        <p className="hm-sub num">
          <b className={vm.home?.upnlCls}>{vm.home?.upnl}</b> {vm.home?.subTail}
        </p>
        <div className="hm-money">
          <button type="button" className="hm-mbtn primary" onClick={vm.fund?.openDeposit}>
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              style={{ fill: "none", stroke: "currentColor" }}
            >
              <path d="M12 5v14" />
              <path d="m6 13 6 6 6-6" />
            </svg>
            Deposit
          </button>
          <button type="button" className="hm-mbtn" onClick={vm.fund?.openWithdraw}>
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              style={{ fill: "none", stroke: "currentColor" }}
            >
              <path d="M12 19V5" />
              <path d="m6 11 6-6 6 6" />
            </svg>
            Withdraw
          </button>
        </div>
      </div>
    </div>
  );
}
