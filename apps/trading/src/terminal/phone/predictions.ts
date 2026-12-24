import { CATEGORY_LABEL } from "@/predict/data";
import { formatCents, formatPct, formatSignedUsd, formatUsd, formatVolume } from "@/predict/format";
import { findMarket, focusOutcome, positionInfo, positions, watched } from "@/predict/store";
import type { Market } from "@/predict/types";

export interface PredictionRow {
  market: Market;
  chip: string;
  chipCls: "long" | "short";
  sub: string;
  big: string;
  small: string;
  tone: "" | "up" | "down";
}

export function predictionCounts() {
  return { positions: positions.length, watched: Object.keys(watched).length };
}

export function predictionPositionRows(asHistory: boolean): PredictionRow[] {
  return positions.map((position) => {
    const info = positionInfo(position);
    const chipCls = position.side === "no" ? "short" : "long";
    const sub = Math.round(position.shares).toLocaleString("en-US") + " Shares";
    const cost = position.shares * position.avg;
    if (asHistory) {
      return {
        market: info.market,
        chip: "Bought " + info.label,
        chipCls,
        sub,
        big: formatCents(position.avg),
        small: formatUsd(cost),
        tone: "",
      };
    }
    const pnlPct = position.avg ? (info.pnl / cost) * 100 : 0;
    return {
      market: info.market,
      chip: info.label,
      chipCls,
      sub,
      big: formatSignedUsd(info.pnl),
      small: (info.pnl < 0 ? "▼ " : "▲ ") + Math.abs(pnlPct).toFixed(2) + "%",
      tone: info.pnl < 0 ? "down" : "up",
    };
  });
}

export function watchedPredictionRows(): PredictionRow[] {
  const rows: PredictionRow[] = [];
  Object.keys(watched).forEach((marketId) => {
    const market = findMarket(marketId);
    if (!market) {
      return;
    }
    const outcome = focusOutcome(market);
    rows.push({
      market,
      chip: CATEGORY_LABEL[market.cat] || "Market",
      chipCls: "long",
      sub: formatVolume(market.vol) + " Vol",
      big: formatPct(outcome.p),
      small: market.type === "binary" ? market.focusName || market.yesLabel || "Yes" : outcome.name,
      tone: "",
    });
  });
  return rows;
}
