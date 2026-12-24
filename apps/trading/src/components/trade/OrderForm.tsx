import { Fragment } from "react";
import { parseStyle } from "@/lib/style";
import type { AriaBoolean, TerminalViewModel } from "@/terminal/types";

export function OrderForm({ vm }: { vm: TerminalViewModel }) {
  return (
    <>
      <span className="grab" aria-hidden="true" />
      <div className="sheet-head">
        <h2>
          <img className="logo xs" src={vm.m?.logo} alt="" />
          <span>
            {"Trade "}
            {vm.m?.sym}
            {vm.sfx}
          </span>
        </h2>
        <button
          type="button"
          className="btn btn-icon"
          aria-label="Close Order Form"
          onClick={vm.closeAll}
        >
          <svg
            width="20"
            height="20"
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
      <div className="tp-row">
        {vm.isPerps ? (
          <>
            <button
              type="button"
              className="tp-btn mm-btn"
              onClick={vm.toggleMode}
              aria-label={`Margin mode ${vm.marginMode ?? ""}. Switch to ${vm.mm?.other ?? ""}`}
              title={`Switch to ${vm.mm?.other ?? ""}`}
            >
              <span>{vm.marginMode}</span>
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                style={{ fill: "none", stroke: "currentColor" }}
              >
                <path d="M7 4 3 8l4 4" />
                <path d="M3 8h13" />
                <path d="m17 20 4-4-4-4" />
                <path d="M21 16H8" />
              </svg>
            </button>
            <button
              type="button"
              className="tp-btn num"
              aria-expanded={vm.levOpenStr as AriaBoolean}
              onClick={vm.toggleLev}
              aria-label={`Leverage ${vm.lev ?? ""}x`}
            >
              <span>{vm.lev}x</span>
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                style={{ fill: "none", stroke: "currentColor" }}
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>
          </>
        ) : null}
        <button
          type="button"
          className="btn btn-icon sm pane-tools tp-collapse"
          aria-label="Collapse Trade Panel"
          onClick={vm.collapseTrade}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            style={{ fill: "none", stroke: "currentColor" }}
          >
            <path d="m14 6 6 6-6 6" />
            <path d="M4 4v16" />
          </svg>
        </button>
      </div>
      {vm.levOpen ? (
        <>
          <div className="lev-pop">
            <label className="field-label" htmlFor="lev">
              <span>Leverage</span>
              <span className="lev-val num">{vm.lev}x</span>
            </label>
            <input
              id="lev"
              className="range"
              type="range"
              min="1"
              max={vm.m?.max}
              step="1"
              value={vm.lev ?? ""}
              onChange={vm.onLev}
              style={parseStyle(`--fill: ${vm.levFill ?? ""}%`)}
            />
            <div className="range-scale num">
              <span>1x</span>
              <span>{vm.m?.max}x</span>
            </div>
          </div>
        </>
      ) : null}
      <div className="tabs tp-tabs" role="tablist" aria-label="Order Type">
        {(vm.otabs || []).map((item: any, i: any) => (
          <Fragment key={i}>
            <button
              type="button"
              role="tab"
              className={item?.cls}
              aria-selected={item?.pressed}
              onClick={item?.pick}
            >
              {item?.label}
            </button>
          </Fragment>
        ))}
      </div>
      <div className="seg" role="group" aria-label="Direction">
        <button
          type="button"
          className={vm.longCls}
          aria-pressed={vm.isLongStr as AriaBoolean}
          onClick={vm.pickLong}
        >
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            style={{ fill: "none", stroke: "currentColor" }}
          >
            <path d="M7 17 17 7M9 7h8v8" />
          </svg>
          {vm.dirL?.buy}
        </button>
        <button
          type="button"
          className={vm.shortCls}
          aria-pressed={vm.isShortStr as AriaBoolean}
          onClick={vm.pickShort}
        >
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            style={{ fill: "none", stroke: "currentColor" }}
          >
            <path d="M7 7l10 10M17 9v8H9" />
          </svg>
          {vm.dirL?.sell}
        </button>
      </div>
      <dl className="tp-lines num">
        <div>
          <dt>Available</dt>
          <dd>
            {vm.freeText}
            {" USDC"}
          </dd>
        </div>
        <div>
          <dt>{vm.posLbl}</dt>
          <dd>{vm.posLine}</dd>
        </div>
      </dl>
      {vm.isLimit ? (
        <>
          <div className="tp-input">
            <label htmlFor="limit-price">Price</label>
            <input id="limit-price" type="text" value={vm.limit ?? ""} onChange={vm.onLimit} />
            <span>USD</span>
          </div>
        </>
      ) : null}
      <div className="tp-input">
        <label htmlFor="margin">Size</label>
        <input id="margin" type="text" value={vm.size ?? ""} onChange={vm.onSize} />
        <span>USDC</span>
      </div>
      <div className="tp-slider">
        <input
          className="range"
          type="range"
          min="0"
          max="100"
          step="1"
          value={vm.sizePct ?? ""}
          onChange={vm.onPct}
          aria-label="Size as a Percent of Available"
          style={parseStyle(`--fill: ${vm.sizePct ?? ""}%`)}
        />
        <span className="pct-box num">{vm.sizePct}%</span>
      </div>
      {vm.isPerps ? (
        <>
          <label className="tp-check">
            <input type="checkbox" checked={!!vm.reduceOnly} onChange={vm.toggleReduce} />
            Reduce Only
          </label>
          <div className="tp-tph">
            <label className="tp-check">
              <input
                type="checkbox"
                checked={!!vm.ordTp?.on}
                disabled={!!vm.ordTp?.disabled}
                onChange={vm.ordTp?.toggle}
              />
              Take Profit / Stop Loss
            </label>
            <button
              type="button"
              className="ib"
              aria-label="Closes your position at market when the mark price reaches your take profit or stop loss. Gain and loss are measured on your margin. Use the unit menu to enter USDC instead."
              data-tip="Closes your position at market when the mark price reaches your take profit or stop loss. Gain and loss are measured on your margin. Use the unit menu to enter USDC instead."
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                strokeWidth="2"
                strokeLinecap="round"
                aria-hidden="true"
                style={{ fill: "none", stroke: "currentColor" }}
              >
                <circle cx="12" cy="12" r="9" />
                <path d="M12 11v5M12 8h.01" />
              </svg>
            </button>
          </div>
          {vm.ordTp?.on ? (
            <>
              <div className="tp-tpsl">
                {(vm.ordTp?.rows || []).map((item: any, i: any) => (
                  <Fragment key={i}>
                    <div className="tpf">
                      <input
                        id={item?.pxId}
                        type="text"
                        inputMode="decimal"
                        placeholder={item?.pxPh}
                        aria-label={item?.pxPh}
                        value={item?.px ?? ""}
                        onChange={item?.onPx}
                      />
                    </div>
                    <div className="tpf">
                      <input
                        id={item?.amtId}
                        type="text"
                        inputMode="decimal"
                        placeholder={item?.amtPh}
                        aria-label={item?.amtPh}
                        value={item?.amt ?? ""}
                        onChange={item?.onAmt}
                      />
                      <button
                        type="button"
                        className={item?.unitCls}
                        aria-haspopup="listbox"
                        aria-expanded={item?.openStr}
                        aria-label={item?.unitAria}
                        onClick={item?.toggle}
                      >
                        {item?.unitLabel}
                        <svg
                          className="dd-chev"
                          width="12"
                          height="12"
                          viewBox="0 0 24 24"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                          style={{ fill: "none", stroke: "currentColor" }}
                        >
                          <path d="m6 9 6 6 6-6" />
                        </svg>
                      </button>
                      {item != null && item.open ? (
                        <>
                          <button
                            type="button"
                            className="dd-scrim"
                            aria-label="Close"
                            onClick={item?.toggle}
                          />
                          <div className="dd-menu" role="listbox">
                            {(item?.opts || []).map((option: any, i2: any) => (
                              <Fragment key={i2}>
                                <button
                                  type="button"
                                  role="option"
                                  className={option?.cls}
                                  aria-selected={option?.sel}
                                  onClick={option?.pick}
                                >
                                  <span>{option?.label}</span>
                                </button>
                              </Fragment>
                            ))}
                          </div>
                        </>
                      ) : null}
                    </div>
                  </Fragment>
                ))}
                {vm.ordTp?.hasErr ? (
                  <>
                    <p className="tp-err" role="alert">
                      {vm.ordTp?.err}
                    </p>
                  </>
                ) : null}
              </div>
            </>
          ) : null}
        </>
      ) : null}
      <button
        type="button"
        className={`cta ${vm.side ?? ""}`}
        disabled={!!vm.ctaDisabled}
        onClick={vm.placeOrder}
      >
        {vm.ctaText}
      </button>
      <dl className="tp-details num">
        {vm.isPerps ? (
          <>
            <div>
              <dt>Liquidation Price</dt>
              <dd>{vm.liqText}</dd>
            </div>
          </>
        ) : null}
        <div>
          <dt>Order Value</dt>
          <dd>{vm.posText}</dd>
        </div>
        {vm.isPerps ? (
          <>
            <div>
              <dt>Margin Required</dt>
              <dd>{vm.marginReq}</dd>
            </div>
          </>
        ) : null}
        {vm.isSpot ? (
          <>
            <div>
              <dt>You Receive</dt>
              <dd>{vm.recvText}</dd>
            </div>
          </>
        ) : null}
        <div>
          <dt>Fees</dt>
          <dd>{vm.feeText}</dd>
        </div>
      </dl>
      <section className="vsel" aria-label="Venue">
        <button
          type="button"
          className="vsel-row"
          aria-expanded={vm.q?.openStr as AriaBoolean}
          onClick={vm.q?.toggle}
        >
          <span className="vs-l">Venue</span>
          <span className="vs-r">
            <img className="logo xxs" src={vm.q?.selLogo} data-venue="1" alt="" />
            {vm.q?.selName}
            {vm.q?.selIsBest ? (
              <>
                <span className="best-pill">Best</span>
              </>
            ) : null}
            <small className="num">
              {vm.q?.count}
              {" options"}
            </small>
            <svg
              className="q-chev"
              width="12"
              height="12"
              viewBox="0 0 24 24"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              style={{ fill: "none", stroke: "currentColor" }}
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </span>
        </button>
        {vm.q?.open ? (
          <>
            <div
              className="vsel-list"
              role="listbox"
              aria-label="Venues Ranked by Cost for This Order"
            >
              {(vm.q?.all || []).map((item: any, i: any) => (
                <Fragment key={i}>
                  <button
                    type="button"
                    role="option"
                    className={item?.cls}
                    aria-selected={item?.selected}
                    onClick={item?.pick}
                  >
                    <span className="vo-rank num">{item?.rank}</span>
                    <img className="logo xs" src={item?.logo} data-venue="1" alt="" />
                    <span className="vo-name">{item?.name}</span>
                    <span className="vo-r num">
                      <b>{item?.fill}</b>
                      <small className={item?.deltaCls}>{item?.delta}</small>
                    </span>
                    <span className="vo-check" aria-hidden="true">
                      {item != null && item.isSel ? (
                        <>
                          <svg
                            width="14"
                            height="14"
                            viewBox="0 0 24 24"
                            strokeWidth="2.4"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                            style={{ fill: "none", stroke: "currentColor" }}
                          >
                            <path d="m5 12 5 5 9-10" />
                          </svg>
                        </>
                      ) : null}
                    </span>
                  </button>
                </Fragment>
              ))}
            </div>
          </>
        ) : null}
      </section>
    </>
  );
}
