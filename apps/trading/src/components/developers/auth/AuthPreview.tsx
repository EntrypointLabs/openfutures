import { Icon } from "@/components/developers/Icon";
import type { AuthViewModel } from "@/terminal/developers/auth";
import { parseStyle } from "@/lib/style";

/** Animated product preview beside the form: three sample apps on the platform and its venues. */
export function AuthPreview({ au }: { au: AuthViewModel }) {
  return (
    <aside className="au-r" aria-label="About UltraFinance">
      <div className="au-r-in">
        <div className="au-stage" role="img" aria-label={au.meshAlt}>
          <div className="au-apps">
            <div className="au-app">
              <div className="au-app-t">
                <b>Markets</b>
                <span>24h</span>
              </div>
              {au.mkRows.map((mkRow, index) => (
                <div key={index} className={mkRow.cls}>
                  <img src={mkRow.logo} alt="" />
                  <b>{mkRow.sym}</b>
                  <em>{mkRow.px}</em>
                  <i>{mkRow.ch}</i>
                </div>
              ))}
              <div className="au-lev au-mkf">
                <span>42 markets</span>
                <b>Perps and Spot</b>
              </div>
              <i className="au-up u1" />
            </div>
            <div className="au-app">
              <div className="au-app-t">
                <b>BTC-PERP</b>
                <span>86,412.50</span>
              </div>
              <div className="au-seg2">
                <span className="on">Buy</span>
                <span>Sell</span>
              </div>
              <div className="au-fld">
                <em>250</em>
                <span>USDC</span>
              </div>
              <div className="au-lev">
                <span>Best Fill</span>
                <b>6 venues</b>
              </div>
              <div className="au-bars">
                {au.vBars.map((vBar, index) => (
                  <div key={index} className="au-bar2">
                    <img src={vBar.logo} alt="" />
                    <span>
                      <i className={vBar.cls} style={parseStyle(`width: ${vBar.w}%`)} />
                    </span>
                    <em>{vBar.px}</em>
                  </div>
                ))}
              </div>
              <div className="au-cta2 au-hl h2">Buy BTC-PERP</div>
              <i className="au-up u2" />
            </div>
            <div className="au-app">
              <div className="au-app-t">
                <b>Swap</b>
                <span>Spot</span>
              </div>
              <div className="au-pane">
                <img src={au.usdcLogo} alt="" />
                <em>2,500.00</em>
                <span>USDC</span>
              </div>
              <div className="au-swap">
                <Icon size={13} join d="M12 5v14M6 13l6 6 6-6" />
              </div>
              <div className="au-pane">
                <img src={au.solLogo} alt="" />
                <em>13.56</em>
                <span>SOL</span>
              </div>
              <div className="au-lev">
                <span>Route</span>
                <b>1 SOL = 184.27</b>
              </div>
              <div className="au-bars">
                {au.sBars.map((sBar, index) => (
                  <div key={index} className="au-bar2">
                    <img src={sBar.logo} alt="" />
                    <span>
                      <i className={sBar.cls} style={parseStyle(`width: ${sBar.w}%`)} />
                    </span>
                    <em>{sBar.px}</em>
                  </div>
                ))}
              </div>
              <div className="au-cta2 au-hl h3">Swap</div>
              <i className="au-up u3" />
            </div>
          </div>
          <div className="au-band">
            <span className="au-port p1" />
            <span className="au-port p2" />
            <span className="au-port p3" />
            <svg width="30" height="30" viewBox="-6 -6 112 112" aria-hidden="true">
              <path
                fillRule="evenodd"
                d="M18.7 0L13 13L0 18.7L0 37L25 48L25 52L0 63L0 81.3L13 87L18.7 100L37 100L48 75L52 75L63 100L81.3 100L87 87L100 81.3L100 63L75 52L75 48L100 37L100 18.7L87 13L81.3 0L63 0L52 25L48 25L37 0ZM28 28L28 72L72 72L72 28Z"
              />
            </svg>
            <i />
          </div>
          <div className="au-infra">
            {au.venueLogos.map((venueLogo, index) => (
              <img key={index} src={venueLogo.src} alt="" />
            ))}
          </div>
        </div>
      </div>
    </aside>
  );
}
