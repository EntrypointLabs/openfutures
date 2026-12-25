export const BRAND_MARK =
  "M18.7 0L13 13L0 18.7L0 37L25 48L25 52L0 63L0 81.3L13 87L18.7 100L37 100L48 75L52 75L63 100L81.3 100L87 87L100 81.3L100 63L75 52L75 48L100 37L100 18.7L87 13L81.3 0L63 0L52 25L48 25L37 0ZM28 28L28 72L72 72L72 28Z";

/** The UltraFinance mark and name. */
export function Brand() {
  return (
    <div className="dv-brand">
      <span className="bmark" aria-hidden="true">
        <svg width="22" height="22" viewBox="-6 -6 112 112">
          <path className="bmark-g" fillRule="evenodd" d={BRAND_MARK} />
        </svg>
      </span>
      <b>UltraFinance</b>
    </div>
  );
}
