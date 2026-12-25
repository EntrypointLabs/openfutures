import type { MouseEvent } from "react";
import { formatCents, formatDelta, formatPct } from "@/predict/format";
import { useFlash } from "@/predict/hooks";
import { sideLabel } from "@/predict/store";
import type { FlashDirection, Market, Outcome, Side } from "@/predict/types";
import { Icon } from "../icons";

function opposite(direction: FlashDirection | undefined): FlashDirection | undefined {
  return direction && (direction === "up" ? "down" : "up");
}

/** An outcome's chance or price that flashes in the direction the outcome last moved. */
export function LiveValue({
  outcome,
  kind,
  className = "",
}: {
  outcome: Outcome;
  kind: "pct" | Side;
  className?: string;
}) {
  const text =
    kind === "pct" ? formatPct(outcome.p) : formatCents(kind === "no" ? 1 - outcome.p : outcome.p);
  const flash = useFlash(text, outcome.p, () =>
    kind === "no" ? opposite(outcome.flash) : outcome.flash,
  );
  return (
    <span
      key={flash.count}
      className={"num" + (className ? " " + className : "") + flash.className}
      data-b={kind + ":" + outcome.id}
      onAnimationEnd={flash.clear}
    >
      {text}
    </span>
  );
}

export function EventDelta({ change, bind }: { change: number; bind?: string }) {
  const flat = Math.abs(change) < 0.05;
  return (
    <span
      className={"pm-delta num" + (flat ? " pm-muted" : change > 0 ? " is-up" : " is-down")}
      data-b={bind}
    >
      {flat ? null : <Icon name={change > 0 ? "up" : "down"} size={9} />}
      <span>{formatDelta(change)}</span>
    </span>
  );
}

export function PickButton({
  market,
  outcome,
  side,
  solid,
  onPick,
}: {
  market: Market;
  outcome: Outcome;
  side: Side;
  solid?: boolean;
  onPick: (outcomeId: string, side: Side) => void;
}) {
  return (
    <button
      type="button"
      className={"pm-yn is-" + side + (solid ? " is-solid" : "")}
      data-act="pick"
      data-oid={outcome.id}
      data-side={side}
      onClick={(event: MouseEvent) => {
        event.stopPropagation();
        onPick(outcome.id, side);
      }}
    >
      <span className="pme-buy">Buy</span>
      <span>{sideLabel(market, side)}</span>
      <LiveValue outcome={outcome} kind={side} />
    </button>
  );
}
