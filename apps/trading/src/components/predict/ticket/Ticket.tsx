import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { formatCents, formatPct, formatSignedUsd, formatUsd } from "@/predict/format";
import { usePredict } from "@/predict/hooks";
import { findMarket, findOutcome, priceOf, sideLabel, toast, trade, ui } from "@/predict/store";
import {
  applyPatch,
  capitalize,
  clamp,
  cleanAmount,
  cleanLimit,
  EMPTY_TICKET,
  floorCents,
  normalizeLimit,
  orderName,
  sharesText,
  SLIDER_BARS,
  ticketPercent,
  ticketPosition,
  ticketQuote,
  ticketStatus,
  trimNumber,
  valueForPercent,
  type TicketPatch,
  type TicketState,
} from "@/predict/ticket";
import type { Market, Side } from "@/predict/types";
import { Icon } from "../icons";
import { MarketIcon, OutcomeIcon } from "../MarketIcon";

/** A change of target sent to a mounted ticket; a new `seq` makes the ticket apply it. */
export interface TicketCommand {
  seq: number;
  patch: TicketPatch;
}

export interface TicketHandle {
  /** Closes the outcome menu and reports whether it was open. */
  closeMenu: () => boolean;
}

function Segment<T extends string>({
  group,
  items,
  current,
  onPick,
}: {
  group: string;
  items: [T, string][];
  current: T;
  onPick: (value: T) => void;
}) {
  return (
    <div className="pm-seg pmt-seg" role="tablist">
      {items.map(([value, label]) => (
        <button
          key={value}
          type="button"
          role="tab"
          aria-selected={value === current}
          className={value === current ? "is-active" : ""}
          data-a={group}
          data-v={value}
          data-k={group + value}
          onClick={() => onPick(value)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

function Row({
  label,
  value,
  className,
  bind,
}: {
  label: string;
  value: ReactNode;
  className?: string;
  bind?: string;
}) {
  return (
    <div className="pmt-row">
      <span className="pmt-rl">{label}</span>
      <span className={"pmt-rv num" + (className ? " " + className : "")} data-r={bind}>
        {value}
      </span>
    </div>
  );
}

function OutcomeMenu({
  market,
  selectedId,
  onPick,
}: {
  market: Market;
  selectedId: string;
  onPick: (outcomeId: string) => void;
}) {
  // Chances are read when the menu opens, so rows do not shift under the pointer.
  const [chances] = useState(() => market.outcomes.map((outcome) => formatPct(outcome.p)));
  return (
    <div className="pmt-ocm" role="listbox">
      {market.outcomes.map((outcome, i) => (
        <button
          key={outcome.id}
          type="button"
          role="option"
          aria-selected={outcome.id === selectedId}
          className={outcome.id === selectedId ? "is-on" : ""}
          data-a="outcome"
          data-v={outcome.id}
          onClick={(event) => {
            event.stopPropagation();
            onPick(outcome.id);
          }}
        >
          <span className="pmt-ocx">
            <OutcomeIcon market={market} outcome={outcome} size={24} />
            <span>{outcome.name}</span>
          </span>
          <span className="num">{chances[i]}</span>
        </button>
      ))}
    </div>
  );
}

export function Ticket({
  initial,
  command,
  overlay,
  onDone,
  handle,
}: {
  initial: TicketPatch;
  command?: TicketCommand;
  overlay?: boolean;
  onDone?: () => void;
  handle?: { current: TicketHandle | null };
}) {
  usePredict("tick", "balance", "positions");
  const [state, setState] = useState<TicketState>(() =>
    applyPatch(EMPTY_TICKET, { side: "yes", action: "buy", ...initial }),
  );
  const [appliedSeq, setAppliedSeq] = useState(command?.seq);
  const rootRef = useRef<HTMLDivElement>(null);
  const focusKey = useRef<string | null>(null);
  const dragging = useRef(false);

  if (command && command.seq !== appliedSeq) {
    setAppliedSeq(command.seq);
    setState(applyPatch(state, command.patch));
  }

  useLayoutEffect(() => {
    const key = focusKey.current;
    focusKey.current = null;
    if (key) {
      rootRef.current
        ?.querySelector<HTMLElement>('[data-k="' + key + '"]')
        ?.focus({ preventScroll: true });
    }
  });

  useEffect(() => {
    if (!state.menu) {
      return;
    }
    const onPointerDown = (event: globalThis.PointerEvent) => {
      if (!(event.target as Element).closest?.(".pmt-oc")) {
        setState((current) => ({ ...current, menu: false }));
      }
    };
    document.addEventListener("pointerdown", onPointerDown, true);
    return () => document.removeEventListener("pointerdown", onPointerDown, true);
  }, [state.menu]);

  useEffect(() => {
    if (!handle) {
      return;
    }
    handle.current = {
      closeMenu: () => {
        if (!state.menu) {
          return false;
        }
        focusKey.current = "menu";
        setState({ ...state, menu: false });
        return true;
      },
    };
    return () => {
      handle.current = null;
    };
  });

  const market = findMarket(state.marketId);
  if (!market) {
    return (
      <div
        className={"pmt" + (overlay ? " is-overlay" : " is-card")}
        data-step={state.step}
        ref={rootRef}
      />
    );
  }
  const outcome = findOutcome(market, state.outcomeId);
  const sell = state.action === "sell";
  const quoted = ticketQuote(state);
  const held = ticketPosition(state);
  const percent = ticketPercent(state);
  const status = ticketStatus(state, quoted);
  const barsOn = percent <= 0 ? 0 : Math.max(1, Math.round((percent / 100) * SLIDER_BARS));

  const patch = (change: TicketPatch, focus?: string) => {
    focusKey.current = focus || focusKey.current;
    setState(applyPatch(state, change));
  };
  const setValue = (value: string) => {
    setState(sell ? { ...state, shares: value } : { ...state, amount: value });
  };
  const setPercent = (value: number) => setValue(valueForPercent(state, value));
  const review = () => {
    if (status) {
      return;
    }
    focusKey.current = "confirm";
    setState({ ...state, reviewed: quoted, step: "review", menu: false });
  };
  const confirm = () => {
    const reviewed = state.reviewed;
    if (!reviewed) {
      return;
    }
    const name = orderName(state);
    const result = trade({
      marketId: market.id,
      outcomeId: outcome.id,
      side: state.side,
      action: state.action,
      amount: reviewed.cost,
      limit: reviewed.price,
    });
    if (!result.ok) {
      toast(result.error || "Order Failed", "bad");
      return;
    }
    const verb = sell ? "Sold" : "Bought";
    focusKey.current = "done";
    setState({
      ...state,
      filled: {
        sell,
        verb,
        shares: reviewed.shares,
        price: reviewed.price,
        cost: reviewed.cost,
        payout: reviewed.payout,
        name,
      },
      step: "done",
      shares: sell ? "" : state.shares,
    });
    toast(
      verb + " " + sharesText(reviewed.shares) + " " + name + " At " + formatCents(reviewed.price),
    );
  };
  const finish = () => {
    if (onDone) {
      onDone();
      return;
    }
    focusKey.current = "cta";
    const next: TicketState = { ...state, step: "form", filled: null };
    if (sell) {
      const position = ticketPosition(next);
      next.shares = position ? trimNumber(floorCents(position.shares)) : "";
    }
    setState(next);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;
    const bound = target.getAttribute("data-r");
    if (event.key === "Escape" && state.menu) {
      event.stopPropagation();
      focusKey.current = "menu";
      setState({ ...state, menu: false });
      return;
    }
    if (event.key === "Enter" && (bound === "amount" || bound === "limit")) {
      event.preventDefault();
      review();
      return;
    }
    if (bound !== "bars") {
      return;
    }
    const steps: Record<string, number> = {
      ArrowRight: percent + 1,
      ArrowUp: percent + 1,
      ArrowLeft: percent - 1,
      ArrowDown: percent - 1,
      PageUp: percent + 10,
      PageDown: percent - 10,
      Home: 0,
      End: 100,
    };
    if (event.key in steps) {
      event.preventDefault();
      setPercent(steps[event.key]);
    }
  };

  const percentAt = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    setPercent(clamp((event.clientX - box.left) / Math.max(1, box.width), 0, 1) * 100);
  };

  const sideButton = (side: Side) => {
    const on = state.side === side;
    return (
      <button
        type="button"
        className={"pmt-side is-" + side + (on ? " is-on" : "")}
        aria-pressed={on}
        data-a="side"
        data-v={side}
        data-k={"side" + side}
        onClick={() => patch({ side })}
      >
        <span>{sideLabel(market, side)}</span>
        <span className="num" data-r={"px-" + side}>
          {formatCents(priceOf(market, outcome.id, side))}
        </span>
      </button>
    );
  };

  const head = (
    <>
      <div className="pmt-top">
        <Segment
          group="action"
          items={[
            ["buy", "Buy"],
            ["sell", "Sell"],
          ]}
          current={state.action}
          onPick={(action) => patch({ action })}
        />
        <Segment
          group="type"
          items={[
            ["market", "Market"],
            ["limit", "Limit"],
          ]}
          current={state.type}
          onPick={(type) => patch({ type })}
        />
      </div>
      <div className="pmt-id">
        <MarketIcon market={market} size={44} />
        <div className="pmt-idt">
          <div className="pmt-q">{market.q}</div>
          <div className="pmt-closes">{"Closes " + market.closesLabel}</div>
        </div>
      </div>
      {market.type === "multi" ? (
        <div className="pmt-oc">
          <button
            type="button"
            className="pmt-ocb"
            aria-haspopup="listbox"
            aria-expanded={state.menu}
            data-a="menu"
            data-k="menu"
            onClick={() => setState({ ...state, menu: !state.menu })}
          >
            <span className="pmt-ocl">Outcome</span>
            <span className="pmt-ocn">
              <OutcomeIcon market={market} outcome={outcome} size={24} />
              <span>{outcome.name}</span>
            </span>
            <span className="pmt-ocp num" data-r="oc-p">
              {formatPct(outcome.p)}
            </span>
            <Icon name="chevDown" size={16} />
          </button>
          {state.menu ? (
            <OutcomeMenu
              market={market}
              selectedId={outcome.id}
              onPick={(outcomeId) => patch({ outcomeId }, "menu")}
            />
          ) : null}
        </div>
      ) : null}
      <div className="pmt-sides">
        {sideButton("yes")}
        {sideButton("no")}
      </div>
    </>
  );

  let body: ReactNode;
  if (state.step === "review" && state.reviewed) {
    const reviewed = state.reviewed;
    const realized = reviewed.cost - reviewed.shares * (held ? held.avg : reviewed.price);
    body = (
      <>
        <div className="pmt-rvh">Review Order</div>
        <div className="pmt-sum">
          <Row label="Order" value={capitalize(state.action) + " " + orderName(state)} />
          <Row label="Type" value={state.type === "limit" ? "Limit" : "Market"} />
          <Row label="Shares" value={sharesText(reviewed.shares)} />
          <Row label="Price" value={formatCents(reviewed.price)} />
          <Row label={sell ? "Proceeds" : "Cost"} value={formatUsd(reviewed.cost)} />
          <div className="pmt-hr" />
          {sell ? (
            <div className="pmt-pay">
              <div>
                <div className="pmt-pl">Realized P&amp;L</div>
                <div className="pmt-pd num">{"At " + formatCents(reviewed.price)}</div>
              </div>
              <div className={"pmt-pv num " + (realized < 0 ? "is-down" : "is-up")}>
                {formatSignedUsd(realized)}
              </div>
            </div>
          ) : (
            <div className="pmt-pay">
              <div>
                <div className="pmt-pl">Max Payout</div>
                <div className="pmt-pd">{market.closesLabel}</div>
              </div>
              <div className="pmt-pv num">{formatUsd(reviewed.payout)}</div>
            </div>
          )}
        </div>
        <div className="pmt-acts">
          <button
            type="button"
            className="pmt-ghost"
            data-a="back"
            data-k="back"
            onClick={() => {
              focusKey.current = "cta";
              setState({ ...state, step: "form", reviewed: null });
            }}
          >
            Back
          </button>
          <button
            type="button"
            className="pmt-cta"
            data-a="confirm"
            data-k="confirm"
            onClick={confirm}
          >
            {"Confirm " + capitalize(state.action)}
          </button>
        </div>
      </>
    );
  } else if (state.step === "done" && state.filled) {
    const filled = state.filled;
    body = (
      <>
        <div className="pmt-ok">
          <span className="pmt-okic">
            <Icon name="check" size={24} />
          </span>
          <div className="pmt-okt">Order Filled</div>
          <div className="pmt-oks num">
            {filled.verb +
              " " +
              sharesText(filled.shares) +
              " " +
              filled.name +
              " At " +
              formatCents(filled.price)}
          </div>
        </div>
        <div className="pmt-sum">
          <Row label={filled.sell ? "Proceeds" : "Cost"} value={formatUsd(filled.cost)} />
          {filled.sell ? null : <Row label="Max Payout" value={formatUsd(filled.payout)} />}
          <Row label="Balance" value={formatUsd(ui.balance)} />
        </div>
        <button type="button" className="pmt-cta" data-a="done" data-k="done" onClick={finish}>
          Done
        </button>
      </>
    );
  } else {
    const realized = held ? quoted.cost - quoted.shares * held.avg : 0;
    body = (
      <>
        {state.type === "limit" ? (
          <label className="pmt-field">
            <span className="pmt-fl">Limit Price</span>
            <span className="pmt-fr">
              <button
                type="button"
                className="pmt-step"
                data-a="lim"
                data-v="-1"
                data-k="lim-"
                aria-label="Decrease Limit Price"
                onClick={() => stepLimit(-1)}
              >
                −
              </button>
              <input
                className="pmt-in is-lim num"
                data-r="limit"
                data-k="limit"
                type="text"
                inputMode="decimal"
                autoComplete="off"
                aria-label="Limit Price in Cents"
                value={state.limit || ""}
                onChange={(event) => setState({ ...state, limit: cleanLimit(event.target.value) })}
                onBlur={() => setState({ ...state, limit: normalizeLimit(state.limit) })}
              />
              <span className="pmt-cur">¢</span>
              <button
                type="button"
                className="pmt-step"
                data-a="lim"
                data-v="1"
                data-k="lim+"
                aria-label="Increase Limit Price"
                onClick={() => stepLimit(1)}
              >
                +
              </button>
            </span>
          </label>
        ) : null}
        <label className="pmt-field">
          <span className="pmt-fl">{sell ? "Shares" : "Amount"}</span>
          <span className="pmt-fr">
            {sell ? null : <span className="pmt-cur">$</span>}
            <input
              className="pmt-in num"
              data-r="amount"
              data-k="amount"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              placeholder="0"
              aria-label={sell ? "Shares" : "Amount In Dollars"}
              value={sell ? state.shares : state.amount}
              onChange={(event) => setValue(cleanAmount(event.target.value))}
            />
          </span>
        </label>
        <div className="pmt-chips">
          {[10, 50, 100].map((step) => (
            <button
              key={step}
              type="button"
              className="pmt-chip num"
              data-a="chip"
              data-v={step}
              data-k={"chip" + step}
              onClick={() =>
                setValue(trimNumber((parseFloat(sell ? state.shares : state.amount) || 0) + step))
              }
            >
              {"+" + (sell ? "" : "$") + step}
            </button>
          ))}
          <button
            type="button"
            className="pmt-chip"
            data-a="chip"
            data-v="max"
            data-k="chipmax"
            onClick={() => setPercent(100)}
          >
            Max
          </button>
        </div>
        <div className="pmt-sl">
          <div
            className="pmt-bars"
            data-r="bars"
            data-k="bars"
            role="slider"
            tabIndex={0}
            aria-label={sell ? "Percent of Position" : "Percent of Balance"}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
            aria-valuetext={percent + "%"}
            onPointerDown={(event) => {
              dragging.current = true;
              event.currentTarget.setPointerCapture(event.pointerId);
              event.currentTarget.focus({ preventScroll: true });
              percentAt(event);
              event.preventDefault();
            }}
            onPointerMove={(event) => {
              if (dragging.current) {
                percentAt(event);
              }
            }}
            onPointerUp={() => {
              dragging.current = false;
            }}
            onPointerCancel={() => {
              dragging.current = false;
            }}
          >
            {Array.from({ length: SLIDER_BARS }, (_, i) => (
              <i key={i} className={i < barsOn ? "is-on" : ""} />
            ))}
          </div>
          <span className="pmt-pct num" data-r="pct">
            {percent + "%"}
          </span>
        </div>
        <div className="pmt-bal">
          {sell ? "Position " : "Balance "}
          <span className="num" data-r="bal">
            {sell ? (held ? sharesText(held.shares) + " Shares" : "None") : formatUsd(ui.balance)}
          </span>
        </div>
        <div className="pmt-sum">
          {sell ? (
            <>
              <Row label="Proceeds" value={formatUsd(quoted.cost)} bind="r1" />
              <Row label="Avg Price" value={held ? formatCents(held.avg) : "0.0¢"} bind="r2" />
              <Row
                label="Position"
                value={held ? sharesText(held.shares) + " " + orderName(state) : "None"}
                bind="r3"
              />
              <div className="pmt-hr" />
              <div className="pmt-pay">
                <div>
                  <div className="pmt-pl">Realized P&amp;L</div>
                  <div className="pmt-pd num" data-r="pd">
                    {"At " + formatCents(quoted.price)}
                  </div>
                </div>
                <div className={"pmt-pv num " + (realized < 0 ? "is-down" : "is-up")} data-r="pv">
                  {formatSignedUsd(realized)}
                </div>
              </div>
            </>
          ) : (
            <>
              <Row label="Cost" value={formatUsd(quoted.cost)} bind="r1" />
              <Row
                label="Shares"
                value={sharesText(quoted.shares) + " at " + formatCents(quoted.price)}
                bind="r2"
              />
              <Row
                label="Profit If Right"
                value={formatSignedUsd(quoted.profit)}
                className="is-up"
                bind="r3"
              />
              <div className="pmt-hr" />
              <div className="pmt-pay">
                <div>
                  <div className="pmt-pl">Max Payout</div>
                  <div className="pmt-pd">{market.closesLabel}</div>
                </div>
                <div className="pmt-pv num" data-r="pv">
                  {formatUsd(quoted.payout)}
                </div>
              </div>
            </>
          )}
        </div>
        <button
          type="button"
          className="pmt-cta"
          data-r="cta"
          data-a="review"
          data-k="cta"
          disabled={!!status}
          onClick={review}
        >
          {status || "Review " + capitalize(state.action)}
        </button>
      </>
    );
  }

  function stepLimit(direction: number) {
    const next = Math.round(((parseFloat(state.limit || "") || 0) + direction) * 10) / 10;
    setState({ ...state, limit: clamp(next, 0.1, 99.9).toFixed(1) });
  }

  return (
    <div
      className={"pmt" + (overlay ? " is-overlay" : " is-card")}
      data-step={state.step}
      ref={rootRef}
      onKeyDown={onKeyDown}
      onClick={(event) => {
        if (state.menu && !(event.target as Element).closest("[data-a]")) {
          setState({ ...state, menu: false });
        }
      }}
    >
      {head}
      <div className="pmt-body">{body}</div>
    </div>
  );
}
