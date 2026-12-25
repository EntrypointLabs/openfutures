import { identicon } from "@/lib/identicon";
import aapl from "./logos/aapl.svg?inline";
import binance from "./logos/binance.svg?inline";
import btc from "./logos/btc.svg?inline";
import bybit from "./logos/bybit.svg?inline";
import coinbase from "./logos/coinbase.svg?inline";
import doge from "./logos/doge.svg?inline";
import eth from "./logos/eth.svg?inline";
import eurusd from "./logos/eurusd.svg?inline";
import gbpusd from "./logos/gbpusd.svg?inline";
import gmx from "./logos/gmx.svg?inline";
import hype from "./logos/hype.svg?inline";
import jupiter from "./logos/jupiter.svg?inline";
import kraken from "./logos/kraken.svg?inline";
import lighter from "./logos/lighter.svg?inline";
import nvda from "./logos/nvda.svg?inline";
import pepe from "./logos/pepe.svg?inline";
import sol from "./logos/sol.svg?inline";
import sui from "./logos/sui.svg?inline";
import tsla from "./logos/tsla.svg?inline";
import uniswap from "./logos/uniswap.svg?inline";
import us100 from "./logos/us100.svg?inline";
import us30 from "./logos/us30.svg?inline";
import us500 from "./logos/us500.svg?inline";
import usdc from "./logos/usdc.svg?inline";
import usdjpy from "./logos/usdjpy.svg?inline";
import variational from "./logos/variational.svg?inline";
import wti from "./logos/wti.svg?inline";
import xau from "./logos/xau.svg?inline";
import xrp from "./logos/xrp.svg?inline";

// Inlined as data URIs because the share-card and snapshot exports rasterise DOM through an
// SVG foreignObject, which cannot load external image URLs.
export const LOGOS: Record<string, string> = {
  aapl,
  binance,
  btc,
  bybit,
  coinbase,
  dia: us30,
  doge,
  eth,
  eur: eurusd,
  eurusd,
  gbp: gbpusd,
  gbpusd,
  gmx,
  hype,
  jpy: usdjpy,
  jupiter,
  kraken,
  lighter,
  nvda,
  pepe,
  qqq: us100,
  sol,
  spy: us500,
  sui,
  tsla,
  uniswap,
  us100,
  us30,
  us500,
  usdc,
  usdjpy,
  variational,
  wti,
  xau,
  xrp,
  pfp: identicon("kai.trades"),
};
