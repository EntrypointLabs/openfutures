import type { CSSProperties } from "react";
import { avatarArt, coinLogo, marketArt, outcomeArt, sourceArt } from "@/predict/art";
import type { Market, Outcome, Source } from "@/predict/types";
import { Icon, type IconName } from "./icons";

function sized(size: number) {
  return { "--s": size + "px" } as CSSProperties;
}

function ArtTile({ src, size, className }: { src: string; size: number; className?: string }) {
  return (
    <span className={"pm-ico is-img" + (className ? " " + className : "")} style={sized(size)}>
      <img className="pm-art" src={src} alt="" draggable={false} />
    </span>
  );
}

export function MarketIcon({ market, size = 40 }: { market: Market; size?: number }) {
  const art = marketArt(market);
  if (art) {
    return <ArtTile src={art} size={size} />;
  }
  const logo = coinLogo(market.icon.coin);
  return (
    <span className={"pm-ico" + (logo ? " is-img" : "")} style={sized(size)}>
      {logo ? (
        <img className="logo" src={logo} alt="" />
      ) : (
        <Icon name={(market.icon.glyph || "chart") as IconName} size={Math.round(size * 0.5)} />
      )}
    </span>
  );
}

/** Renders nothing for outcomes that have no artwork. */
export function OutcomeIcon({
  market,
  outcome,
  size = 28,
}: {
  market: Market;
  outcome: Outcome;
  size?: number;
}) {
  const art = outcomeArt(market, outcome);
  return art ? <ArtTile src={art} size={size} className="pm-oico" /> : null;
}

export function SourceIcon({
  source,
  size = 36,
}: {
  source: Pick<Source, "id" | "name">;
  size?: number;
}) {
  return <ArtTile src={sourceArt(source)} size={size} className="pm-sico" />;
}

export function TraderAvatar({ handle }: { handle: string }) {
  return (
    <span className="pme-av pme-av-img">
      <img src={avatarArt(handle)} alt="" />
    </span>
  );
}
