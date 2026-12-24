import { Fragment } from "react";
import type { AriaBoolean, TerminalViewModel } from "@/terminal/types";

export function SettingsSheet({ vm }: { vm: TerminalViewModel }) {
  return (
    <>
      <button
        type="button"
        className="fd-scrim"
        aria-label="Close Settings"
        onClick={vm.st?.close}
      />
      <div className="fd-sheet st-sheet" role="dialog" aria-label="Settings">
        <span className="hm-grab" aria-hidden="true" />
        <div className="fd-head">
          <h2>Settings</h2>
          <button type="button" className="fd-hbtn fd-x" aria-label="Close" onClick={vm.st?.close}>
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
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>
        <p className="ob-lbl">Order Routing</p>
        <button
          type="button"
          className={vm.ob?.routeCls}
          role="switch"
          aria-checked={vm.ob?.routeStr as AriaBoolean}
          onClick={vm.ob?.toggleRoute}
        >
          <span>
            <b>Smart Routing</b>
            <small>{vm.ob?.routeSub}</small>
          </span>
          <span className="ob-sw" aria-hidden="true">
            <i />
          </span>
        </button>
        {vm.ob?.routeOff ? (
          <>
            <p className="ob-lbl">Always Trade On</p>
            <div className="ob-venue-grid">
              {(vm.ob?.venuePick || []).map((venuePickItem: any, i: any) => (
                <Fragment key={i}>
                  <button
                    type="button"
                    className={venuePickItem?.cls}
                    aria-pressed={venuePickItem?.pressed}
                    onClick={venuePickItem?.pick}
                  >
                    <img className="logo" src={venuePickItem?.logo} data-venue="1" alt="" />
                    {venuePickItem?.name}
                  </button>
                </Fragment>
              ))}
            </div>
          </>
        ) : null}
        <p className="ob-lbl">App Mode</p>
        <div className="ob-art-modes st-modes">
          <button
            type="button"
            className={vm.ob?.spotCls}
            aria-pressed={vm.ob?.spotStr as AriaBoolean}
            onClick={vm.ob?.pickSpot}
          >
            <span className="obm-ic">
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                style={{ fill: "none", stroke: "currentColor" }}
              >
                <circle cx="12" cy="12" r="8.5" />
                <path d="M14.6 9.4c-.5-.8-1.5-1.3-2.6-1.3-1.5 0-2.6.8-2.6 1.9 0 2.6 5.3 1.3 5.3 4 0 1.1-1.2 1.9-2.7 1.9-1.2 0-2.2-.5-2.7-1.3M12 6.6v1.5M12 15.9v1.5" />
              </svg>
            </span>
            <b>Spot</b>
            <small>Buy and hold the asset itself. No leverage.</small>
          </button>
          <button
            type="button"
            className={vm.ob?.perpsCls}
            aria-pressed={vm.ob?.perpsStr as AriaBoolean}
            onClick={vm.ob?.pickPerps}
          >
            <span className="obm-ic">
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                style={{ fill: "none", stroke: "currentColor" }}
              >
                <path d="M7 4v16M17 4v16" />
                <rect x="4.5" y="8" width="5" height="7" rx="1" />
                <rect x="14.5" y="6" width="5" height="9" rx="1" />
              </svg>
            </span>
            <b>Perps</b>
            <small>Go long or short with leverage.</small>
          </button>
        </div>
        <p className="ob-lbl">Theme</p>
        <div className="ob-themes">
          {(vm.ob?.themes || []).map((theme: any, i: any) => (
            <Fragment key={i}>
              <button
                type="button"
                className={theme?.cls}
                aria-pressed={theme?.pressed}
                onClick={theme?.pick}
              >
                <i className={theme?.sw} />
                {theme?.label}
              </button>
            </Fragment>
          ))}
        </div>
        <p className="ob-lbl">Legal</p>
        <div className="st-legal">
          <span>{vm.st?.termsLine}</span>
          <span className="st-links">
            <a href="#" onClick={vm.ob?.openTerms}>
              Terms
            </a>
            <a href="#" onClick={vm.ob?.openPrivacy}>
              Privacy
            </a>
            <a href="#" onClick={vm.ob?.openCookies}>
              Cookies
            </a>
          </span>
        </div>
        <button type="button" className="ob-btn ghost st-replay" onClick={vm.st?.replay}>
          Replay the Introduction
        </button>
      </div>
    </>
  );
}
