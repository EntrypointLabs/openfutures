import { InfoTip } from "@/components/common/InfoTip";
import { DropdownField } from "@/components/developers/DropdownField";
import { Icon } from "@/components/developers/Icon";
import { KitMount } from "@/components/developers/KitMount";
import type { ConsolePage } from "@/components/developers/pages/types";
import { parseStyle } from "@/lib/style";
import type { DevelopersViewModel } from "@/terminal/developers/viewModel";

const EXPERIENCE_HELP =
  "Pro is the full terminal with an order book and order types. Lite removes the book and asks for an amount and one tap. Every kit ships both.";
const BOX_HELP =
  "Kits are source files copied into your project, so you can change anything. They call the REST API and WebSockets directly with your publishable key. There is no SDK underneath.";

function KitGallery({ dev }: { dev: DevelopersViewModel }) {
  const kit = dev.kit;
  return (
    <>
      <div className="kg-bar">
        <div className="kg-l">
          <div className="dv-seg" role="group" aria-label="Experience">
            {kit.gx.map((option, index) => (
              <button
                key={index}
                type="button"
                className={option.cls}
                aria-pressed={option.pressed}
                onClick={option.pick}
              >
                {option.label}
              </button>
            ))}
          </div>
          <InfoTip tip={EXPERIENCE_HELP} />
        </div>
        <div className="dv-seg" role="tablist" aria-label="Library">
          {kit.gtabs.map((option, index) => (
            <button
              key={index}
              type="button"
              role="tab"
              className={option.cls}
              aria-selected={option.pressed}
              onClick={option.pick}
            >
              {option.label}
              <em>{option.n}</em>
            </button>
          ))}
        </div>
      </div>
      {kit.gKits ? (
        <div className="kg-grid">
          {kit.tiles.map((tile, index) => (
            <button
              key={index}
              type="button"
              className="kg-tile"
              aria-label={tile.aria}
              onClick={tile.open}
            >
              <KitMount as="span" className="kg-pv" signature={tile.dSig} fit="css" />
              <KitMount as="span" className="kg-ph" signature={tile.mSig} fit="h" />
              <span className="kg-ft">
                <b>{tile.name}</b>
                <small>{tile.tag}</small>
                <i className="kg-go" aria-hidden="true">
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    style={{ fill: "none", stroke: "currentColor" }}
                  >
                    <path d="M7 17 17 7M9 7h8v8" />
                  </svg>
                </i>
              </span>
            </button>
          ))}
        </div>
      ) : null}
      {kit.gBlocks ? (
        <div className="kg-grid kg-blocks">
          {kit.blocks.map((block, index) => (
            <button
              key={index}
              type="button"
              className={block.cls}
              aria-label={block.aria}
              onClick={block.open}
            >
              <KitMount as="span" className="kg-bv" signature={block.sig} fit="in" />
              <span className="kg-ft">
                <b>{block.name}</b>
                <small>{block.kit}</small>
              </span>
            </button>
          ))}
        </div>
      ) : null}
    </>
  );
}

type KitDetailModel = NonNullable<DevelopersViewModel["kit"]["d"]>;

function KitKnobs({ detail }: { detail: KitDetailModel }) {
  return (
    <div className="kd-kn">
      {detail.knobs.map((knob, index) => (
        <div key={index} className={knob.cls}>
          <span>{knob.label}</span>
          {knob.isSeg ? (
            <div className="dv-seg sm" role="group" aria-label={knob.label}>
              {knob.opts.map((option, optionIndex) => (
                <button
                  key={optionIndex}
                  type="button"
                  className={option.cls}
                  aria-pressed={option.pressed}
                  onClick={option.pick}
                >
                  {option.label}
                </button>
              ))}
            </div>
          ) : null}
          {knob.isDd && knob.dd ? <DropdownField dropdown={knob.dd} /> : null}
          {knob.isRange ? (
            <>
              <b className="kn-rv num">{knob.txt}</b>
              <input
                className="range"
                type="range"
                min="0"
                max="28"
                step="1"
                aria-label={knob.label}
                value={knob.val}
                onChange={knob.onRange}
                style={parseStyle(`--fill: ${knob.fill}%`)}
              />
            </>
          ) : null}
          {knob.isColor ? (
            <>
              <input
                className="dv-in kn-hex mono"
                type="text"
                spellCheck="false"
                aria-label="Accent Hex"
                value={knob.hex}
                onChange={knob.onHex}
              />
              <div className="kn-sw" role="group" aria-label="Accent Presets">
                {knob.sws.map((swatch, swatchIndex) => (
                  <button
                    key={swatchIndex}
                    type="button"
                    className={swatch.cls}
                    aria-label={swatch.c}
                    aria-pressed={swatch.pressed}
                    style={{ background: swatch.c }}
                    onClick={swatch.pick}
                  />
                ))}
              </div>
            </>
          ) : null}
        </div>
      ))}
    </div>
  );
}

function KitDetail({ detail }: { detail: KitDetailModel }) {
  return (
    <>
      <div className={detail.cls}>
        <section className="kd-stage" aria-label="Preview">
          <div className="kd-top">
            <div className="kd-g">
              <DropdownField dropdown={detail.view} className="dd dv-dd dv-dd-l" />
              {detail.hasDev ? (
                <div className="dv-seg sm" role="group" aria-label="Device">
                  {detail.devs.map((option, index) => (
                    <button
                      key={index}
                      type="button"
                      className={option.cls}
                      aria-pressed={option.pressed}
                      onClick={option.pick}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
            <div className="kd-g">
              <div className="dv-seg sm" role="tablist" aria-label="Preview or Code">
                {detail.tabs.map((option, index) => (
                  <button
                    key={index}
                    type="button"
                    role="tab"
                    className={option.cls}
                    aria-selected={option.pressed}
                    onClick={option.pick}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                className="dv-icb kd-tg"
                aria-label={detail.panelLbl}
                data-tip={detail.panelLbl}
                onClick={detail.togglePanel}
              >
                <Icon stroke="1.8" join d="M4 5h16v14H4zM15 5v14" />
              </button>
            </div>
          </div>
          {detail.isPreview ? (
            <div className="kd-pv">
              <KitMount className={detail.mCls} signature={detail.sig} fit={detail.fit} />
            </div>
          ) : null}
          {detail.isCode ? (
            <div className="kd-code">
              {detail.parts.map((part, index) => (
                <div key={index} className="kc-part">
                  <div className="kc-h">
                    <span>
                      <b>{part.t}</b>
                      <small>{part.s}</small>
                    </span>
                    <button type="button" className="dv-icb" aria-label={part.aria} onClick={part.copy}>
                      <Icon size={15} stroke="1.8" join d="M9 9h11v11H9zM5 15H4V4h11v1" />
                    </button>
                  </div>
                  <pre className="kc-code mono">{part.c}</pre>
                </div>
              ))}
            </div>
          ) : null}
        </section>
        {detail.panelOn ? (
          <aside className="kd-panel" aria-label="Customise">
            <KitKnobs detail={detail} />
            <div className="kd-pf">
              <DropdownField dropdown={detail.target} />
              <button type="button" className="btn btn-primary" onClick={detail.copyInstall}>
                Copy Install Command
              </button>
              <button
                type="button"
                className="btn"
                disabled={detail.resetDis}
                onClick={detail.reset}
              >
                Reset to Default
              </button>
            </div>
          </aside>
        ) : null}
      </div>
      <section className="dv-card">
        <div className="dv-ch">
          <h2 className="h-i">
            In the Box
            <InfoTip tip={BOX_HELP} />
          </h2>
        </div>
        <div className="dv-rows">
          {detail.box.map((row, index) => (
            <div key={index} className="dv-row">
              <span className="dv-row-l">
                <b>{row.k}</b>
              </span>
              <span className="dv-muted">{row.v}</span>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

/** UI Kits: the gallery of kits and blocks, and a kit's customisable preview with its code. */
export function KitsPage({ dev }: { dev: DevelopersViewModel }) {
  const kit = dev.kit;
  return (
    <>
      {kit.isList ? <KitGallery dev={dev} /> : null}
      {kit.isDetail && kit.d ? <KitDetail detail={kit.d} /> : null}
    </>
  );
}

function KitsBack({ dev }: { dev: DevelopersViewModel }) {
  if (!dev.kit.isDetail) {
    return null;
  }
  return (
    <button type="button" className="dv-back" onClick={dev.kit.back}>
      <Icon stroke="1.8" join d="M10 7 5 12l5 5M5 12h14" />
      <span>All Kits</span>
    </button>
  );
}

export const kitsPage: ConsolePage = { Body: KitsPage, Back: KitsBack };
