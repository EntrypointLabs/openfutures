import { Icon } from "@/components/developers/Icon";
import type { AuthViewModel } from "@/terminal/developers/auth";

/** Terms, Privacy or Status, opened from the footer. */
export function AuthDoc({ au }: { au: AuthViewModel }) {
  const status = au.st;
  return (
    <>
      <div className="au-doc-s" onClick={au.docClose} />
      <div className="au-doc" role="dialog" aria-label={au.docTitle}>
        <div className="au-doc-h">
          <h2>{au.docTitle}</h2>
          <button type="button" className="dv-icb" aria-label="Close" onClick={au.docClose}>
            <Icon d="M6 6l12 12M18 6 6 18" />
          </button>
        </div>
        <div className="au-doc-b">
          {au.docIsText ? (
            <>
              {au.docRows.map((docRow, index) => (
                <div key={index} className="au-doc-r">
                  <b>{docRow.k}</b>
                  <span className={docRow.cls}>{docRow.v}</span>
                </div>
              ))}
            </>
          ) : null}
          {status ? (
            <>
              <div className="au-st-h">
                <span className={status.allCls}>{status.all}</span>
                <div className="dv-env au-st-seg" role="group" aria-label="Time Frame">
                  {status.ranges.map((range, index) => (
                    <button
                      key={index}
                      type="button"
                      className={range.cls}
                      aria-pressed={range.on}
                      onClick={range.pick}
                    >
                      {range.label}
                    </button>
                  ))}
                </div>
              </div>
              <ul className="au-st-l">
                {status.rows.map((row, index) => {
                  return (
                    <li key={index}>
                      <div className="au-st-t">
                        <b>{row.name}</b>
                        <span className={row.cls}>{row.status}</span>
                      </div>
                      <div className="au-st-b" role="img" aria-label={row.alt}>
                        {row.bars.map((bar, barIndex) => (
                          <i key={barIndex} className={bar.cls} title={bar.tip} />
                        ))}
                      </div>
                      <div className="au-st-f">
                        <span>{status.from}</span>
                        <span className="num">{row.up}% uptime</span>
                        <span>Today</span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </>
          ) : null}
          <p className="au-doc-n">{au.docNote}</p>
        </div>
      </div>
    </>
  );
}
