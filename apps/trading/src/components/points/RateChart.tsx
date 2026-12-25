import type { PointsViewModel } from "@/terminal/points/viewModel";

type Rate = Extract<PointsViewModel["rate"], { has: true }>;

/** Points Per Day line chart: weekly conversion marks, the estimated band, and a hover readout. */
export function RateChart({ rate }: { rate: Rate }) {
  return (
    <div className={rate.cls}>
      <div className="cp-plot">
        {rate.gridLines.map((line, index) => (
          <i key={index} className="pth-gl" style={{ top: line.top + "%" }}>
            <span>{line.label}</span>
          </i>
        ))}
        {rate.hasEstimate ? (
          <i className="pth-est" style={{ left: rate.estimateLeft + "%" }}>
            <span>Estimated</span>
          </i>
        ) : null}
        <svg className="pth-wk" viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden="true">
          <path d={rate.weekMarks} vectorEffect="non-scaling-stroke" />
        </svg>
        <svg className="cp-asv" viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden="true">
          <path className="cp-area" d={rate.area} />
        </svg>
        <svg viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden="true">
          <path className="cp-zero" d="" vectorEffect="non-scaling-stroke" />
          <path className="cp-line" d={rate.line} vectorEffect="non-scaling-stroke" />
        </svg>
        <i className="cp-end" style={{ top: rate.endY + "%" }} />
        {rate.isHovered ? (
          <>
            <i className="cp-vl" style={{ left: rate.hoverX + "%" }} />
            <i className="cp-dot" style={{ left: rate.hoverX + "%", top: rate.hoverY + "%" }} />
            <div className={`cp-tip ${rate.tipSide}`} style={{ left: rate.hoverX + "%" }}>
              <span>{rate.tipDate}</span>
              <b className="">{rate.tipValue}</b>
            </div>
          </>
        ) : null}
        <div
          className="cp-hit"
          onPointerMove={rate.move}
          onPointerDown={rate.move}
          onPointerLeave={rate.leave}
        />
      </div>
      <div className="cp-x num">
        <span>{rate.firstDay}</span>
        <span>{rate.lastDay}</span>
      </div>
    </div>
  );
}
