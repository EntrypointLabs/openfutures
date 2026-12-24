import { Fragment } from "react";
import type { TerminalViewModel } from "@/terminal/types";

export function ProfilePanel({ vm }: { vm: TerminalViewModel }) {
  return (
    <aside className="profile" aria-label="Profile">
      <div className="profile-head">
        <span className="avatar lg">
          <img src={vm.pfp} alt="" />
        </span>
        <div className="profile-id">
          <b>kai.trades</b>
        </div>
        <button
          type="button"
          className="btn btn-icon sm profile-close"
          aria-label="Close Profile"
          onClick={vm.closeAll}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            strokeWidth="1.8"
            strokeLinecap="round"
            aria-hidden="true"
            style={{ fill: "none", stroke: "currentColor" }}
          >
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
      </div>
      <div className="eq-card">
        <span>{vm.acctTitle}</span>
        <b className="num">{vm.acct?.equity}</b>
        <p className={`num ${vm.acct?.upnlCls ?? ""}`}>
          {vm.acct?.upnl}
          {" unrealized"}
        </p>
        <dl className="eq-grid num">
          <div>
            <dt>Margin Used</dt>
            <dd>{vm.acct?.used}</dd>
          </div>
          <div>
            <dt>Free</dt>
            <dd>{vm.acct?.free}</dd>
          </div>
          <div>
            <dt>Positions</dt>
            <dd>{vm.acct?.count}</dd>
          </div>
        </dl>
        {vm.isLive ? (
          <>
            <div className="eq-actions">
              <button type="button" className="btn btn-primary" onClick={vm.fund?.openDeposit}>
                Deposit
              </button>
              <button type="button" className="btn" onClick={vm.fund?.openWithdraw}>
                Withdraw
              </button>
            </div>
          </>
        ) : null}
      </div>
      <div className="profile-activity">
        <div className="ttg segmented" role="tablist" aria-label="Your Activity">
          {(vm.segTabs || []).map((item: any, i: any) => (
            <Fragment key={i}>
              <button
                type="button"
                role="tab"
                className={item?.cls}
                aria-selected={item?.pressed}
                onClick={item?.pick}
              >
                <span className="ms-ic" aria-hidden="true">
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    style={{ fill: "none", stroke: "currentColor" }}
                  >
                    <path d={item?.ic} />
                  </svg>
                </span>
                <span>{item?.shortLabel}</span>
              </button>
            </Fragment>
          ))}
        </div>
        {vm.tabPos ? (
          <>
            <div className="hm-list m-list-plain pc-list">
              {(vm.mlist?.pos || []).map((item: any, i: any) => (
                <Fragment key={i}>
                  <button
                    type="button"
                    className="hm-row"
                    aria-haspopup="dialog"
                    onClick={item?.details}
                  >
                    <span className="av">
                      <img className="logo" src={item?.logo} alt="" />
                      {item != null && item.hasVenue ? (
                        <>
                          <img className="av-badge" src={item?.venueLogo} data-venue="1" alt="" />
                        </>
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
                </Fragment>
              ))}
            </div>
            {vm.noPositions ? (
              <>
                <div className="dock-empty">
                  <b>No Open Positions</b>
                  <span>Pick a market and place an order to open one.</span>
                </div>
              </>
            ) : null}
          </>
        ) : null}
        {vm.tabOrd ? (
          <>
            <div className="hm-list m-list-plain pc-list">
              {(vm.mlist?.ord || []).map((item: any, i: any) => (
                <Fragment key={i}>
                  <button
                    type="button"
                    className="hm-row"
                    aria-haspopup="dialog"
                    onClick={item?.details}
                  >
                    <span className="av">
                      <img className="logo" src={item?.logo} alt="" />
                      <img className="av-badge" src={item?.venueLogo} data-venue="1" alt="" />
                    </span>
                    <span className="hm-id">
                      <b className="hm-t2">
                        <span className="hm-tk">
                          {item?.sym}
                          {vm.sfx}
                        </span>
                      </b>
                      <small>
                        <span className={`dir ${item?.sideCls ?? ""}`}>{item?.side}</span>
                        <span className="hm-vn2">Limit</span>
                      </small>
                    </span>
                    <span className="hm-px num">
                      <b>{item?.price}</b>
                      <small className="muted">
                        {item?.filled}
                        {" filled"}
                      </small>
                    </span>
                  </button>
                </Fragment>
              ))}
            </div>
            {vm.noOrders ? (
              <>
                <div className="dock-empty">
                  <b>No Open Orders</b>
                  <span>Limit orders waiting to fill show up here.</span>
                </div>
              </>
            ) : null}
          </>
        ) : null}
        {vm.tabHist ? (
          <>
            <div className="hm-list m-list-plain pc-list">
              {(vm.mlist?.hist || []).map((item: any, i: any) => (
                <Fragment key={i}>
                  <button
                    type="button"
                    className="hm-row"
                    aria-haspopup="dialog"
                    onClick={item?.details}
                  >
                    <span className="av">
                      <img className="logo" src={item?.logo} alt="" />
                      <img className="av-badge" src={item?.venueLogo} data-venue="1" alt="" />
                    </span>
                    <span className="hm-id">
                      <b className="hm-t2">
                        <span className="hm-tk">
                          {item?.sym}
                          {vm.sfx}
                        </span>
                      </b>
                      <small>
                        <span className={`dir ${item?.sideCls ?? ""}`}>{item?.action}</span>
                        <span className="hm-vn2">{item?.time}</span>
                      </small>
                    </span>
                    <span className="hm-px num">
                      <b className={item?.pnlCls}>{item?.big}</b>
                      <small className="muted">{item?.sub}</small>
                    </span>
                  </button>
                </Fragment>
              ))}
            </div>
          </>
        ) : null}
      </div>
      <nav className="settings-list" aria-label="Account Settings">
        <button type="button" onClick={vm.st?.openIt}>
          Settings
        </button>
        <button type="button" onClick={vm.notInPreview}>
          Security
        </button>
        <button type="button" onClick={vm.notInPreview}>
          Referrals
        </button>
        {vm.devAvail ? (
          <>
            <button type="button" onClick={vm.goDev}>
              Developers
            </button>
          </>
        ) : null}
        <button type="button" onClick={vm.notInPreview}>
          Help and Support
        </button>
        <button type="button" className="danger" onClick={vm.notInPreview}>
          Sign Out
        </button>
      </nav>
    </aside>
  );
}
