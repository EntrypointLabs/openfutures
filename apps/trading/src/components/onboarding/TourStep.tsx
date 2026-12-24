import { Fragment } from "react";
import { parseStyle } from "@/lib/style";
import type { AriaBoolean, TerminalViewModel } from "@/terminal/types";
import { LogoTile } from "@openfutures/ui";

export function TourStep({ vm }: { vm: TerminalViewModel }) {
  return (
    <>
      <div className="ob-top">
        <span className="ob-step num">{vm.ob?.stepText}</span>
        <button type="button" className="ob-skip" onClick={vm.ob?.skip}>
          Skip Setup
        </button>
      </div>
      <div
        className="ob-viewport"
        id="ob-viewport"
        onPointerDown={vm.ob?.down}
        onPointerMove={vm.ob?.move}
        onPointerUp={vm.ob?.up}
        onPointerCancel={vm.ob?.up}
      >
        <div className="ob-track" id="ob-track" style={parseStyle(`--i: ${vm.ob?.idx ?? ""}`)}>
          <div className="ob-slide" aria-hidden={vm.ob?.h1 as AriaBoolean}>
            <div className="ob-art ob-art-route" aria-hidden="true">
              <div className="oar-venues">
                {(vm.ob?.venues || []).map((venue: any, i: any) => (
                  <Fragment key={i}>
                    <span className="oar-v">
                      <img className="logo" src={venue?.logo} data-venue="1" alt="" />
                      <em className="num">{venue?.px}</em>
                    </span>
                  </Fragment>
                ))}
              </div>
              <div className="oar-lines">
                <i />
                <i />
                <i />
                <i />
                <i />
                <i />
              </div>
              <div className="oar-best">
                <LogoTile size="sm" />
                <b>Best Fill</b>
                <span className="num">{vm.ob?.bestName}</span>
              </div>
            </div>
            <h2>Every Venue, One Ticket</h2>
            <p>
              OpenFutures compares price, fees and depth across Binance, Bybit, Hyperliquid,
              Lighter, Variational and GMX for every order, then sends it to the cheapest one. One
              balance, one set of positions.
            </p>
          </div>
          <div className="ob-slide" aria-hidden={vm.ob?.h2 as AriaBoolean}>
            <div className="ob-art ob-art-panel">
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
            </div>
            <h2>Routing Is Your Call</h2>
            <p>
              Smart routing is on by default. Turn it off to send every order to one venue you
              choose. Either way, you can still pick a venue for a single order from the order
              panel.
            </p>
          </div>
          <div className="ob-slide" aria-hidden={vm.ob?.h3 as AriaBoolean}>
            <div className="ob-art ob-art-modes">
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
            <h2>Pro or Prop</h2>
            <p>
              Pro trades your own balance. Prop trades capital from the OpenFutures Vault: pass an
              evaluation within the loss limits, then keep 80% of profits. Anyone can supply the
              vault's liquidity. Switch modes in the top bar.
            </p>
          </div>
          <div className="ob-slide" aria-hidden={vm.ob?.h4 as AriaBoolean}>
            <div className="ob-art ob-art-panel">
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
              <p className="ob-lbl">Start Your Watchlist</p>
              <div className="ob-watch">
                {(vm.ob?.watch || []).map((watchItem: any, i: any) => (
                  <Fragment key={i}>
                    <button
                      type="button"
                      className={watchItem?.cls}
                      aria-pressed={watchItem?.pressed}
                      onClick={watchItem?.pick}
                    >
                      <img className="logo" src={watchItem?.logo} alt="" />
                      {watchItem?.sym}
                    </button>
                  </Fragment>
                ))}
              </div>
            </div>
            <h2>Make It Yours</h2>
            <p>
              Pick a look and the markets you want close at hand. Starred markets show up under
              Watchlist everywhere.
            </p>
          </div>
          <div className="ob-slide" aria-hidden={vm.ob?.h5 as AriaBoolean}>
            <div className="ob-art ob-art-panel ob-summary">
              {(vm.ob?.summary || []).map((summaryItem: any, i: any) => (
                <Fragment key={i}>
                  <div className="obs-row">
                    <span>{summaryItem?.k}</span>
                    <b>{summaryItem?.v}</b>
                  </div>
                </Fragment>
              ))}
            </div>
            <h2>You Are All Set</h2>
            <p>
              Everything here can be changed later in Settings, including replaying this
              introduction.
            </p>
          </div>
        </div>
      </div>
      <div className="ob-foot">
        <button
          type="button"
          className="ob-nav"
          aria-label="Previous"
          disabled={!!vm.ob?.prevDis}
          onClick={vm.ob?.prev}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            style={{ fill: "none", stroke: "currentColor" }}
          >
            <path d="m15 18-6-6 6-6" />
          </svg>
        </button>
        <div className="ob-dots" role="tablist" aria-label="Steps">
          {(vm.ob?.dots || []).map((dot: any, i: any) => (
            <Fragment key={i}>
              <button
                type="button"
                role="tab"
                className={dot?.cls}
                aria-label={dot?.label}
                aria-selected={dot?.on}
                onClick={dot?.go}
              />
            </Fragment>
          ))}
        </div>
        {vm.ob?.notLast ? (
          <>
            <button
              type="button"
              className="ob-nav primary"
              aria-label="Next"
              onClick={vm.ob?.next}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                style={{ fill: "none", stroke: "currentColor" }}
              >
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
          </>
        ) : null}
        {vm.ob?.isLast ? (
          <>
            <button type="button" className="ob-btn primary ob-finish" onClick={vm.ob?.finish}>
              Start Trading
            </button>
          </>
        ) : null}
      </div>
    </>
  );
}
