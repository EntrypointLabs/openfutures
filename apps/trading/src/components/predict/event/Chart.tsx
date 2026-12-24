import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { buildEventChart, RANGE_LABEL, RANGES, timeLabel } from "@/predict/event";
import { formatVolume } from "@/predict/format";
import { findOutcome, sideLabel } from "@/predict/store";
import type { ChartRange, Market, SeriesPoint } from "@/predict/types";

function useElementSize(ref: { current: HTMLElement | null }) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) {
      return;
    }
    const measure = () => {
      setSize((current) =>
        current.width === element.clientWidth && current.height === element.clientHeight
          ? current
          : { width: element.clientWidth, height: element.clientHeight },
      );
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [ref]);
  return size;
}

export function EventChart({
  market,
  lineIds,
  colorOf,
  series,
  range,
  rangeChosen,
  candles,
  fullscreen,
  showVolume,
  onRange,
  onCandles,
  onFullscreen,
}: {
  market: Market;
  lineIds: string[];
  colorOf: Record<string, string>;
  series: Record<string, SeriesPoint[]>;
  range: ChartRange;
  /** Whether a range was picked since the page opened. */
  rangeChosen: boolean;
  candles: boolean;
  fullscreen: boolean;
  /** Phones show the market's volume at the start of the range row. */
  showVolume: boolean;
  onRange: (range: ChartRange) => void;
  onCandles: () => void;
  onFullscreen: () => void;
}) {
  const binary = market.type === "binary";
  const boxRef = useRef<HTMLDivElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const { width, height } = useElementSize(boxRef);
  const [hover, setHover] = useState<number | null>(null);
  const [hoverRange, setHoverRange] = useState(range);
  const [tipLeft, setTipLeft] = useState<number | null>(null);
  if (hoverRange !== range) {
    setHoverRange(range);
    setHover(null);
  }

  const chart =
    width && height
      ? buildEventChart({ width, height, lineIds, colorOf, series, range, binary, candles })
      : null;
  const geometry = chart?.geometry;
  const hoverIndex =
    hover != null && geometry ? Math.max(0, Math.min(geometry.count - 1, hover)) : null;
  const hoverX = hoverIndex != null && geometry ? geometry.x(hoverIndex) : 0;

  useLayoutEffect(() => {
    const tip = tipRef.current;
    if (hoverIndex == null || !geometry || !tip) {
      return;
    }
    let left = hoverX + 12;
    if (left + tip.offsetWidth > geometry.plotWidth) {
      left = hoverX - 12 - tip.offsetWidth;
    }
    setTipLeft(Math.round(Math.max(0, left)));
  }, [hoverIndex, hoverX, geometry]);

  const hoverAt = (clientX: number) => {
    const box = boxRef.current;
    if (!box || !geometry) {
      return;
    }
    const rect = box.getBoundingClientRect();
    const zoom = rect.width / (box.clientWidth || rect.width);
    const index = Math.round(
      ((clientX - rect.left) / zoom / geometry.plotWidth) * (geometry.count - 1),
    );
    setHover(Math.max(0, Math.min(geometry.count - 1, index)));
  };
  const hoverOff = () => setHover(null);

  let hoverMarks: ReactNode = null;
  let tipRows: ReactNode = null;
  if (hoverIndex != null && geometry) {
    const x = hoverX.toFixed(1);
    const values = lineIds.map((id) => ({ id, p: series[id][hoverIndex].p }));
    hoverMarks = (
      <>
        <line
          className="pme-ch"
          x1={x}
          x2={x}
          y1={geometry.padTop}
          y2={geometry.padTop + geometry.plotHeight}
        />
        {values.map((value) => (
          <circle
            key={value.id}
            className="pme-hd"
            cx={x}
            cy={geometry.y(value.p).toFixed(1)}
            r="4"
            style={{ fill: colorOf[value.id] }}
          />
        ))}
      </>
    );
    tipRows = (
      <>
        <div className="pme-tip-t num">
          {timeLabel(series[lineIds[0]][hoverIndex].t, range, true)}
        </div>
        {values
          .slice()
          .sort((a, b) => b.p - a.p)
          .map((value) => (
            <div key={value.id} className="pme-tip-r">
              <i className="pme-mk" style={{ background: colorOf[value.id] }} />
              <span>{binary ? sideLabel(market, "yes") : findOutcome(market, value.id).name}</span>
              <b className="num">{(value.p * 100).toFixed(1) + "%"}</b>
            </div>
          ))}
      </>
    );
  }

  return (
    <section className={"pme-chartsec" + (fullscreen ? " is-fs" : "")}>
      <div
        className={"pme-chart" + (hoverIndex != null ? " is-hover" : "")}
        data-chart=""
        ref={boxRef}
        onMouseMove={(event) => hoverAt(event.clientX)}
        onMouseLeave={hoverOff}
        onTouchStart={(event) => hoverAt(event.touches[0].clientX)}
        onTouchMove={(event) => hoverAt(event.touches[0].clientX)}
        onTouchEnd={hoverOff}
        onTouchCancel={hoverOff}
      >
        <svg
          className="pme-svg"
          aria-hidden="true"
          viewBox={chart ? "0 0 " + width + " " + height : undefined}
          width={chart ? width : undefined}
          height={chart ? height : undefined}
        >
          {chart ? (
            <>
              {chart.gridLines.map((line) => [
                <line
                  key={"l" + line.y}
                  className="pme-gl"
                  x1="0"
                  x2={chart.geometry.plotWidth}
                  y1={line.y}
                  y2={line.y}
                />,
                <text
                  key={"t" + line.y}
                  className="pme-ax pme-ay"
                  x="6"
                  y={line.y - 5}
                  textAnchor="start"
                >
                  {line.label}
                </text>,
              ])}
              <line
                className="pme-bl"
                x1="0"
                x2={chart.geometry.plotWidth}
                y1={chart.baseY}
                y2={chart.baseY}
              />
              {chart.timeLabels.map((label, i) => (
                <text
                  key={i}
                  className="pme-ax"
                  x={label.x}
                  y={height - 6}
                  textAnchor={label.anchor}
                >
                  {label.text}
                </text>
              ))}
              {chart.lines.map((line) =>
                line.candles ? (
                  line.candles.map((candle, i) => [
                    <line
                      key={line.id + "w" + i}
                      x1={candle.x}
                      x2={candle.x}
                      y1={candle.highY}
                      y2={candle.lowY}
                      style={{ stroke: candle.color, strokeWidth: 1 }}
                    />,
                    <rect
                      key={line.id + "b" + i}
                      x={candle.bodyX}
                      y={candle.bodyY}
                      width={candle.bodyWidth}
                      height={candle.bodyHeight}
                      rx="1"
                      style={{ fill: candle.color }}
                    />,
                  ])
                ) : (
                  <path
                    key={line.id}
                    className="pme-ln"
                    d={line.path}
                    style={{ stroke: line.color }}
                  />
                ),
              )}
              {chart.ends.map((end) => [
                <circle
                  key={end.id}
                  className="pme-dot"
                  cx={chart.geometry.plotWidth}
                  cy={end.cy}
                  r="3.5"
                  style={{ fill: end.color }}
                />,
                end.label ? (
                  <text
                    key={end.id + "t"}
                    className="pme-end"
                    x={chart.geometry.plotWidth - 8}
                    y={end.label.y}
                    textAnchor="end"
                    style={{ fill: end.label.fill }}
                  >
                    {end.label.text}
                  </text>
                ) : null,
              ])}
              <g className="pme-hov">{hoverMarks}</g>
            </>
          ) : null}
        </svg>
        <div
          className="pme-tip"
          data-tip=""
          hidden={hoverIndex == null}
          ref={tipRef}
          style={tipLeft == null ? undefined : { transform: "translate(" + tipLeft + "px,0)" }}
        >
          {tipRows}
        </div>
      </div>
      <div className="pme-rng" role="tablist" aria-label="Chart Range">
        {showVolume ? (
          <span className="pmh-vol num" data-kv="">
            {formatVolume(market.vol) + " vol"}
          </span>
        ) : null}
        {RANGES.map((id) => (
          <button
            key={id}
            type="button"
            role="tab"
            data-act="range"
            data-range={id}
            className={id === range ? "is-active" : undefined}
            aria-selected={id === range ? "true" : rangeChosen ? "false" : undefined}
            onClick={() => onRange(id)}
          >
            {RANGE_LABEL[id]}
          </button>
        ))}
        <button
          type="button"
          className={"pme-ib pme-ib-c" + (candles ? " is-on" : "")}
          data-act="candle"
          aria-label="Candles"
          aria-pressed={candles}
          onClick={onCandles}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M8 3v4M8 17v4M16 3v3M16 16v5" />
            <rect x="5.5" y="7" width="5" height="10" rx="1" />
            <rect x="13.5" y="6" width="5" height="10" rx="1" />
          </svg>
        </button>
        <button
          type="button"
          className="pme-ib"
          data-act="fs"
          aria-label="Fullscreen"
          onClick={onFullscreen}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
          </svg>
        </button>
      </div>
    </section>
  );
}
