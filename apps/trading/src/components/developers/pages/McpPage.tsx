import { COPY_ICON, EditActions } from "@/components/developers/agents/parts";
import { SortHeads } from "@/components/developers/table";
import type { ConsolePage } from "@/components/developers/pages/types";
import { InfoTip } from "@/components/common/InfoTip";
import { Icon } from "@/components/developers/Icon";
import type { CodeLine } from "@/terminal/developers/highlight";
import type { DevelopersViewModel } from "@/terminal/developers/viewModel";

function CodeLines({ lines }: { lines: CodeLine[] }) {
  return (
    <pre className="dv-cg-b mono">
      {lines.map((line, index) => (
        <span key={index} className="dv-cl">
          {line.toks.map((tok, tokIndex) => (
            <span key={tokIndex} className={tok.k}>
              {tok.t}
            </span>
          ))}
        </span>
      ))}
    </pre>
  );
}

/** MCP Server: how to connect a client, which tools it gets and who is connected. */
export function McpPage({ dev }: { dev: DevelopersViewModel }) {
  const mcp = dev.mcp;
  return (
    <>
      <section className="dv-card">
        <div className="dv-ch">
          <h2 className="h-i">
            Connection
            <InfoTip tip="One server for every agent. Each connection acts as exactly one agent, with that agent's keys and allowance, never a person's." />
          </h2>
        </div>
        <div className="dv-rows">
          <div className="dv-row">
            <span className="dv-row-l">
              <b>Server URL</b>
            </span>
            <button type="button" className="dv-idb" onClick={mcp.copyUrl}>
              <span>{mcp.url}</span>
              <Icon size={15} stroke="1.8" join d={COPY_ICON} />
            </button>
          </div>
          <div className="dv-row">
            <span className="dv-row-l">
              <b>Transport</b>
            </span>
            <b className="dv-val">Streamable HTTP</b>
          </div>
          <div className="dv-row">
            <span className="dv-row-l h-i">
              <b>Authentication</b>
              <InfoTip tip="Claude and Cursor sign in with OAuth and you pick the agent. Headless agents send an agent key as a Bearer token." />
            </span>
            <b className="dv-val">OAuth or agent key</b>
          </div>
        </div>
      </section>
      <section className="dv-card dv-req">
        <div className="dv-ch">
          <h2 className="h-i">
            Connect a Client
            <InfoTip tip="Add the server to your client, then pick or paste the agent it acts as." />
          </h2>
        </div>
        <div className="dv-req-b dv-req-1">
          <div className="dv-cg">
            <div className="dv-cg-h">
              <div className="dv-cg-tabs" role="tablist" aria-label="Client">
                {mcp.langs.map((lang, index) => (
                  <button
                    key={index}
                    type="button"
                    role="tab"
                    className={lang.cls}
                    aria-selected={lang.pressed}
                    onClick={lang.pick}
                  >
                    {lang.label}
                  </button>
                ))}
              </div>
              <button type="button" className="dv-icb" aria-label="Copy Code" onClick={mcp.copy}>
                <Icon size={15} stroke="1.8" join d={COPY_ICON} />
              </button>
            </div>
            <CodeLines lines={mcp.lines} />
          </div>
        </div>
      </section>
      <section className={mcp.e.cls}>
        <div className="dv-ch">
          <h2 className="h-i">
            Tools
            <InfoTip tip="Read tools never touch the allowance. Metered tools count against it and park for approval when they go over." />
          </h2>
          <EditActions section={mcp.e} />
        </div>
        <div className="dv-tw">
          <div className="dv-t dv-t-mcp" role="table" aria-label="MCP tools">
            <div className="dv-tr dv-th" role="row">
              <span role="columnheader">Tool</span>
              <span role="columnheader">What It Does</span>
              <span role="columnheader">Access</span>
              <span role="columnheader">Enabled</span>
            </div>
            {mcp.tools.map((tool, index) => (
              <div key={index} className="dv-tr" role="row">
                <span role="cell">
                  <b>{tool.name}</b>
                </span>
                <span role="cell" className="dv-muted">
                  {tool.desc}
                </span>
                <span role="cell">{tool.access}</span>
                <span role="cell">
                  {mcp.e.view ? <span className={tool.txtCls}>{tool.txt}</span> : null}
                  {mcp.e.on ? (
                    <button
                      type="button"
                      className={tool.sw.cls}
                      role="switch"
                      aria-checked={tool.sw.str}
                      aria-label={tool.name}
                      onClick={tool.toggle}
                    >
                      <i />
                    </button>
                  ) : null}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="dv-card dv-req">
        <div className="dv-ch">
          <h2 className="h-i">
            When an Agent Hits a Limit
            <InfoTip tip="The call is parked, not dropped. The agent can poll get_approval or you get the agent.approval.requested webhook. A paused agent gets 423 agent_paused on metered tools." />
          </h2>
        </div>
        <div className="dv-req-b dv-req-1">
          <div className="dv-cg">
            <div className="dv-cg-h">
              <span className="dv-cg-t">Response</span>
              <button type="button" className="dv-icb" aria-label="Copy" onClick={mcp.copyErr}>
                <Icon size={15} stroke="1.8" join d={COPY_ICON} />
              </button>
            </div>
            <CodeLines lines={mcp.errLines} />
          </div>
        </div>
      </section>
      <section className="dv-card dv-tcard">
        <div className="dv-ch">
          <h2 className="h-i">
            Sessions
            <InfoTip tip="Clients connected right now. Disconnecting ends the session; the agent can connect again unless it is paused." />
          </h2>
        </div>
        {mcp.hasSes ? (
          <div className="dv-tw">
            <div className="dv-t dv-t-mses" role="table" aria-label="MCP sessions">
              <div className="dv-tr dv-th" role="row">
                <SortHeads heads={dev._h.mses} />
              </div>
              {mcp.ses.map((session, index) => (
                <div key={index} className="dv-tr" role="row">
                  <span role="cell">
                    <b>{session.agent}</b>
                  </span>
                  <span role="cell">{session.client}</span>
                  <span role="cell" className="dv-muted num">
                    {session.since}
                  </span>
                  <span role="cell" className="num">
                    {session.calls}
                  </span>
                  <span role="cell" className="dv-muted num">
                    {session.last}
                  </span>
                  <span role="cell" className="dv-acts">
                    <button type="button" className="btn sm" onClick={session.drop}>
                      Disconnect
                    </button>
                  </span>
                </div>
              ))}
            </div>
          </div>
        ) : null}
        {mcp.noSes ? (
          <div className="dv-empty">
            <b>No Connected Clients</b>
            <span>Connect a client above to see it here.</span>
          </div>
        ) : null}
      </section>
    </>
  );
}

export const mcpPage: ConsolePage = { Body: McpPage };
