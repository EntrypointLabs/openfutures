import { SortHeads, TablePager } from "@/components/developers/table";
import type { ConsolePage } from "@/components/developers/pages/types";
import { InfoTip } from "@/components/common/InfoTip";
import { Icon } from "@/components/developers/Icon";
import type { DevelopersViewModel } from "@/terminal/developers/viewModel";

/** Webhooks: endpoints, each expanding to its signing secret, events and recent deliveries. */
export function WebhooksPage({ dev }: { dev: DevelopersViewModel }) {
  const wh = dev.wh;
  return (
    <section className="dv-card dv-tcard">
      <div className="dv-tw">
        <div className="dv-t dv-t-wh" role="table" aria-label="Endpoints">
          <div className="dv-tr dv-th" role="row">
            <SortHeads heads={wh.heads} />
          </div>
          {wh.rows.map((row, index) => (
            <div key={index} className={row.groupCls} role="rowgroup">
              <button
                type="button"
                className="dv-tr dv-tr-b"
                role="row"
                aria-expanded={row.open}
                onClick={row.toggle}
              >
                <span role="cell">
                  <b>{row.host}</b>
                  <small className="dv-sub">{row.path}</small>
                </span>
                <span role="cell">
                  <span>{row.evCount}</span>
                  <small className="dv-sub">{row.ev1}</small>
                </span>
                <span role="cell">
                  <em className={row.stCls}>{row.st}</em>
                </span>
                <span role="cell" className={`num ${row.okCls}`}>
                  {row.ok}
                </span>
                <span role="cell" className="dv-muted">
                  {row.last}
                </span>
                <span role="cell">
                  <Icon className="dv-chev" join d="m6 9 6 6 6-6" />
                </span>
              </button>
              {row.open ? (
                <div className="dv-hd">
                  <div className="dv-hd-l">
                    <div className="dv-hd-b">
                      <span className="dv-k h-i">
                        Signing Secret
                        <InfoTip tip="Verify the UltraFinance-Signature header on every request with this secret." />
                      </span>
                      <div className="dv-sec">
                        <code>{row.sec}</code>
                        <button type="button" className="btn sm" onClick={row.toggleSec}>
                          {row.secLbl}
                        </button>
                        <button
                          type="button"
                          className="dv-icb"
                          aria-label="Copy Signing Secret"
                          onClick={row.copySec}
                        >
                          <Icon size={15} stroke="1.8" join d="M9 9h11v11H9zM5 15H4V4h11v1" />
                        </button>
                      </div>
                    </div>
                    <div className="dv-hd-b">
                      <span className="dv-k">Events</span>
                      <div className="dv-chips">
                        {row.events.map((event, eventIndex) => (
                          <code key={eventIndex} className="dv-chip">
                            {event.e}
                          </code>
                        ))}
                      </div>
                    </div>
                    <div className="dv-hd-acts">
                      <button type="button" className="btn sm" onClick={row.test}>
                        Send Test Event
                      </button>
                      <button type="button" className="btn sm" onClick={row.pause}>
                        {row.pauseLbl}
                      </button>
                      <button type="button" className="btn sm dv-danger" onClick={row.del}>
                        Delete
                      </button>
                    </div>
                  </div>
                  <div className="dv-hd-r">
                    <span className="dv-k">Recent Deliveries</span>
                    <div className="dv-t dv-t-del" role="table" aria-label="Recent Deliveries">
                      <div className="dv-tr dv-th" role="row">
                        <SortHeads heads={dev._h.del} />
                      </div>
                      {row.dels.map((delivery, deliveryIndex) => (
                        <div key={deliveryIndex} className="dv-tr" role="row">
                          <span role="cell">{delivery.ev}</span>
                          <span role="cell">
                            <em className={delivery.codeCls}>{delivery.code}</em>
                          </span>
                          <span role="cell" className="num">
                            {delivery.att}
                          </span>
                          <span role="cell" className="dv-muted num">
                            {delivery.when}
                          </span>
                          <span role="cell">
                            <button type="button" className="mini" onClick={delivery.resend}>
                              Resend
                            </button>
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          ))}
          {wh.none ? (
            <div className="dv-empty">
              <b>No Endpoints Yet</b>
              <span>Add one to hear about fills, liquidations and deposits as they happen.</span>
            </div>
          ) : null}
        </div>
      </div>
      <TablePager pager={wh.pager} />
    </section>
  );
}

function WebhooksActions({ dev }: { dev: DevelopersViewModel }) {
  return (
    <button type="button" className="btn btn-primary dv-pa" onClick={dev.wh.add}>
      <Icon join d="M12 5v14M5 12h14" />
      Add Endpoint
    </button>
  );
}

export const webhooksPage: ConsolePage = { Body: WebhooksPage, Actions: WebhooksActions };
