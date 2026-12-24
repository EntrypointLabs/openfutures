import { useEffect, useState } from "react";
import { coinLogo, marketArt } from "@/predict/art";
import { CATEGORY_LABEL } from "@/predict/data";
import {
  formatCents,
  formatDelta,
  formatNumber,
  formatPct,
  formatSignedUsd,
  formatVolume,
} from "@/predict/format";
import { seededRandom } from "@/predict/random";
import {
  closeShare,
  findMarket,
  findSource,
  focusOutcome,
  positionInfo,
  positionsFor,
  sideLabel,
  timeLeft,
  toast,
} from "@/predict/store";
import type { Market, ShareTarget } from "@/predict/types";
import { Icon } from "../icons";
import { useScrollLock } from "./useScrollLock";

function Barcode({ seed }: { seed: string }) {
  const random = seededRandom("bc" + seed);
  const bars = [];
  let x = 0;
  while (x < 300) {
    const width = 1 + Math.floor(random() * 3) * 1.5;
    const gap = 1.5 + Math.floor(random() * 3) * 1.5;
    if (random() > 0.12) {
      bars.push(<rect key={x} x={x} y="0" width={width} height="46" />);
    }
    x += width + gap;
  }
  return (
    <svg className="pmsh-bc" viewBox="0 0 300 46" preserveAspectRatio="none" aria-hidden="true">
      {bars}
    </svg>
  );
}

function Cell({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd className="num">{value}</dd>
    </div>
  );
}

function ShareCard({
  market,
  mode,
  pick,
}: {
  market: Market;
  mode: "market" | "pos";
  pick: ShareTarget["pick"];
}) {
  const multi = market.type === "multi";
  const lead = multi ? market.outcomes.slice().sort((a, b) => b.p - a.p)[0] : market.outcomes[0];
  const held = positionsFor(market.id);
  const position =
    (pick &&
      held.find((entry) => entry.outcomeId === pick.outcomeId && entry.side === pick.side)) ||
    held[0];
  const art = marketArt(market);
  const info = mode === "pos" && position ? positionInfo(position) : null;
  const up = info ? info.pnl >= 0 : lead.d >= 0;
  return (
    <>
      <div className="pmsh-img" style={art ? { backgroundImage: 'url("' + art + '")' } : undefined}>
        {art ? null : <img src={coinLogo(market.icon.coin)} alt="" />}
        <span className="pmsh-cat">{CATEGORY_LABEL[market.cat] || "Markets"}</span>
        <span className="pmsh-brand">OpenFutures</span>
      </div>
      <h2 className="pmsh-q">{market.q}</h2>
      {info ? (
        <div className="pmsh-big is-pos">
          <b className={"num " + (up ? "is-up" : "is-dn")}>{formatSignedUsd(info.pnl)}</b>
          <em className={"num " + (up ? "is-up" : "is-dn")}>
            {(up ? "+" : "-") + Math.abs(info.pnlPct).toFixed(1) + "%"}
          </em>
        </div>
      ) : (
        <div className="pmsh-big">
          <span>{multi ? lead.name : market.focusName || sideLabel(market, "yes")}</span>
          <b className="num">{formatPct(lead.p)}</b>
          <em className={"num " + (lead.d < 0 ? "is-dn" : "is-up")}>
            {(lead.d < 0 ? "-" : "+") + formatDelta(lead.d) + " pts today"}
          </em>
        </div>
      )}
      <div className="pmsh-cut" />
      <dl className="pmsh-g">
        {info ? (
          <>
            <Cell label="Side" value={info.label} />
            <Cell label="Shares" value={formatNumber(Math.round(position.shares))} />
            <Cell label="Avg Price" value={formatCents(position.avg)} />
            <Cell label="Now" value={formatCents(info.price)} />
          </>
        ) : (
          <>
            <Cell label="Closes" value={market.closesLabel} />
            <Cell label="Time Left" value={timeLeft(market)} />
            <Cell label="Volume" value={formatVolume(market.vol)} />
            <Cell label="Source" value={findSource(market.source)?.name || ""} />
          </>
        )}
      </dl>
      <div className="pmsh-cut" />
      <p className="pmsh-code num">{"openfutures.xyz/predict/" + market.id}</p>
      <Barcode seed={market.id} />
    </>
  );
}

function copy(text: string, done: string) {
  const failed = () => toast("Copy Not Available Here", "bad");
  try {
    navigator.clipboard.writeText(text).then(() => toast(done), failed);
  } catch {
    failed();
  }
}

/** A shareable card for a market, or for the trader's position in it. */
export function ShareSheet({ target }: { target: ShareTarget }) {
  const market = findMarket(target.marketId)!;
  // The card is a picture of the moment it was opened; it does not tick.
  const [hasPosition] = useState(() => positionsFor(market.id).length > 0);
  const [mode, setMode] = useState<"market" | "pos">(
    target.mode === "pos" && hasPosition ? "pos" : "market",
  );
  const [card, setCard] = useState(() => (
    <ShareCard market={market} mode={mode} pick={target.pick} />
  ));
  useScrollLock(true);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        closeShare();
      }
    };
    document.addEventListener("keydown", onKey, true);
    return () => document.removeEventListener("keydown", onKey, true);
  }, []);

  const show = (next: "market" | "pos") => {
    setMode(next);
    setCard(<ShareCard market={market} mode={next} pick={target.pick} />);
  };
  const link = "https://openfutures.xyz/predict/" + market.id;

  return (
    <div
      className="pmsh"
      role="dialog"
      aria-label="Share Market"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          closeShare();
        }
      }}
    >
      <div className="pmsh-in">
        <header className="pmsh-h">
          <button
            type="button"
            className="pmsh-rb"
            data-s="close"
            aria-label="Close"
            onClick={closeShare}
          >
            <Icon name="back" size={20} />
          </button>
          <b>Share</b>
          <span className="pmsh-rb is-ghost" />
        </header>
        {hasPosition ? (
          <div className="pmsh-seg" role="tablist">
            <button
              type="button"
              data-s="market"
              className={mode === "market" ? "is-on" : undefined}
              onClick={() => show("market")}
            >
              Market
            </button>
            <button
              type="button"
              data-s="pos"
              className={mode === "pos" ? "is-on" : undefined}
              onClick={() => show("pos")}
            >
              My Position
            </button>
          </div>
        ) : null}
        <div className="pmsh-scroll">
          <article className="pmsh-t" data-t="">
            {card}
          </article>
        </div>
        <footer className="pmsh-f">
          <button
            type="button"
            className="pmsh-fb"
            data-s="text"
            aria-label="Copy Text"
            onClick={() => {
              const lead = focusOutcome(market);
              copy(
                market.q +
                  " " +
                  (market.type === "multi" ? lead.name + " " : "") +
                  formatPct(lead.p) +
                  " on OpenFutures " +
                  link,
                "Text Copied",
              );
            }}
          >
            <Icon name="doc" size={20} />
          </button>
          <button
            type="button"
            className="pmsh-cta"
            data-s="link"
            onClick={() => copy(link, "Link Copied")}
          >
            <i>
              <Icon name="link" size={18} />
            </i>
            <span>Copy Link</span>
            <Icon name="chevRight" size={18} />
          </button>
        </footer>
      </div>
    </div>
  );
}
