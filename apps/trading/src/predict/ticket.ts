import { formatNumber } from "./format";
import {
  findMarket,
  findOutcome,
  focusOutcome,
  positions,
  priceOf,
  quote,
  sideLabel,
  ui,
} from "./store";
import type { Position, Quote, Side } from "./types";

export const SLIDER_BARS = 36;

export interface TicketState {
  marketId: string | null;
  outcomeId: string | null;
  side: Side;
  action: "buy" | "sell";
  type: "market" | "limit";
  /** Dollars to spend, as typed. */
  amount: string;
  /** Shares to sell, as typed. */
  shares: string;
  /** Limit price in cents, as typed. */
  limit: string | null;
  step: "form" | "review" | "done";
  menu: boolean;
  reviewed: Quote | null;
  filled: FilledOrder | null;
}

export interface FilledOrder {
  sell: boolean;
  verb: string;
  shares: number;
  price: number;
  cost: number;
  payout: number;
  name: string;
}

export interface TicketPatch {
  marketId?: string;
  outcomeId?: string;
  side?: Side;
  action?: "buy" | "sell";
  type?: "market" | "limit";
  amount?: string | number;
}

export const EMPTY_TICKET: TicketState = {
  marketId: null,
  outcomeId: null,
  side: "yes",
  action: "buy",
  type: "market",
  amount: "50",
  shares: "",
  limit: null,
  step: "form",
  menu: false,
  reviewed: null,
  filled: null,
};

/** Keeps digits and one decimal point with at most two decimals. */
export function cleanAmount(value: unknown) {
  let text = String(value == null ? "" : value)
    .replace(/,/g, ".")
    .replace(/[^0-9.]/g, "");
  const dot = text.indexOf(".");
  if (dot >= 0) {
    text =
      text.slice(0, dot + 1) +
      text
        .slice(dot + 1)
        .replace(/\./g, "")
        .slice(0, 2);
  }
  return text.slice(0, 10);
}

export function cleanLimit(value: unknown) {
  let text = cleanAmount(value);
  const dot = text.indexOf(".");
  if (dot >= 0) {
    text = text.slice(0, dot + 2);
  }
  return text.slice(0, 4);
}

export function trimNumber(n: number) {
  return String(Math.round(n * 100) / 100);
}

export function floorCents(n: number) {
  return Math.floor(n * 100 + 1e-6) / 100;
}

export function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

export function sharesText(n: number) {
  return Math.abs(n - Math.round(n)) < 0.005 || n >= 100
    ? formatNumber(Math.round(n))
    : formatNumber(n, 2);
}

export function capitalize(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function ticketPosition(state: TicketState): Position | null {
  return (
    positions.find(
      (position) =>
        position.marketId === state.marketId &&
        position.outcomeId === state.outcomeId &&
        position.side === state.side,
    ) || null
  );
}

function marketPrice(state: TicketState) {
  return priceOf(findMarket(state.marketId)!, state.outcomeId!, state.side);
}

export function normalizeLimit(limit: string | null) {
  return clamp(parseFloat(limit || "") || 0, 0.1, 99.9).toFixed(1);
}

/** Moves the ticket to another market, outcome, side or order kind and returns to the form. */
export function applyPatch(current: TicketState, patch: TicketPatch): TicketState {
  const state = { ...current };
  if (patch.marketId != null && patch.marketId !== state.marketId) {
    const market = findMarket(patch.marketId);
    if (!market) {
      return current;
    }
    state.marketId = market.id;
    state.outcomeId = focusOutcome(market).id;
    state.limit = null;
    state.shares = "";
  }
  const market = findMarket(state.marketId);
  if (!market) {
    return current;
  }
  if (patch.outcomeId != null) {
    const outcome = findOutcome(market, patch.outcomeId);
    if (outcome.id !== state.outcomeId) {
      state.outcomeId = outcome.id;
      state.limit = null;
      state.shares = "";
    }
  }
  if ((patch.side === "yes" || patch.side === "no") && patch.side !== state.side) {
    state.side = patch.side;
    state.limit = null;
    state.shares = "";
  }
  if (patch.action === "buy" || patch.action === "sell") {
    state.action = patch.action;
  }
  if (patch.type === "market" || patch.type === "limit") {
    state.type = patch.type;
  }
  if (patch.amount != null) {
    state.amount = cleanAmount(patch.amount);
  }
  state.step = "form";
  state.menu = false;
  state.reviewed = null;
  state.filled = null;
  if (state.action === "sell" && state.shares === "") {
    const held = ticketPosition(state);
    state.shares = held ? trimNumber(floorCents(held.shares)) : "";
  }
  if (state.type === "limit" && state.limit == null) {
    state.limit = (Math.round(marketPrice(state) * 1000) / 10).toFixed(1);
  }
  return state;
}

export function ticketQuote(state: TicketState): Quote {
  const price =
    state.type === "limit"
      ? clamp(parseFloat(state.limit || "") || 0, 0.1, 99.9) / 100
      : marketPrice(state);
  const order = { marketId: state.marketId!, outcomeId: state.outcomeId!, side: state.side };
  if (state.action === "sell") {
    const shares = parseFloat(state.shares) || 0;
    return {
      ...quote({ ...order, amount: shares * price, limit: price }),
      shares,
      cost: shares * price,
    };
  }
  return quote({
    ...order,
    amount: parseFloat(state.amount) || 0,
    limit: state.type === "limit" ? price : undefined,
  });
}

/** Why the order cannot be placed, or an empty string when it can. */
export function ticketStatus(state: TicketState, quoted: Quote) {
  if (state.action === "sell") {
    const held = ticketPosition(state);
    if (!held) {
      return "No Position to Sell";
    }
    if (quoted.shares <= 0) {
      return "Enter an Amount";
    }
    if (quoted.shares > held.shares + 0.005) {
      return "Exceeds Position";
    }
    return "";
  }
  if (quoted.cost <= 0) {
    return "Enter an Amount";
  }
  if (quoted.cost > ui.balance + 1e-9) {
    return "Insufficient Balance";
  }
  return "";
}

/** How much of the balance (or of the position, when selling) the order uses, 0 to 100. */
export function ticketPercent(state: TicketState) {
  let percent: number;
  if (state.action === "sell") {
    const held = ticketPosition(state);
    percent = held && held.shares > 0 ? ((parseFloat(state.shares) || 0) / held.shares) * 100 : 0;
  } else {
    percent = ui.balance > 0 ? ((parseFloat(state.amount) || 0) / ui.balance) * 100 : 0;
  }
  return Math.round(clamp(percent, 0, 100));
}

export function valueForPercent(state: TicketState, percent: number) {
  const p = clamp(Math.round(percent), 0, 100);
  if (state.action === "sell") {
    const held = ticketPosition(state);
    return held && p
      ? trimNumber(p === 100 ? floorCents(held.shares) : (held.shares * p) / 100)
      : "";
  }
  return p ? trimNumber(p === 100 ? floorCents(ui.balance) : (ui.balance * p) / 100) : "";
}

export function orderName(state: TicketState) {
  const market = findMarket(state.marketId)!;
  return (
    (market.type === "multi" ? findOutcome(market, state.outcomeId).name + " " : "") +
    sideLabel(market, state.side)
  );
}
