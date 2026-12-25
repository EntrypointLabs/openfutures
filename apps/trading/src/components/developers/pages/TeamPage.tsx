import { DropdownField } from "@/components/developers/DropdownField";
import { SortHeads, TablePager } from "@/components/developers/table";
import type { ConsolePage } from "@/components/developers/pages/types";
import { InfoTip } from "@/components/common/InfoTip";
import { Icon } from "@/components/developers/Icon";
import type { DevelopersViewModel } from "@/terminal/developers/viewModel";

/** Team: members with their roles and two-factor status, and what each role may do. */
export function TeamPage({ dev }: { dev: DevelopersViewModel }) {
  const tm = dev.tm;
  return (
    <>
      {tm.hasNoTfa ? (
        <div className="dv-note">
          <Icon size={14} join d="M12 4 2.5 20h19zM12 10v4M12 17h.01" />
          <span>{tm.noTfaTxt}</span>
          <InfoTip tip="Ask them to turn it on in their account. Live treasury moves need two-factor." />
        </div>
      ) : null}
      <section className="dv-card dv-tcard">
        <div className="dv-tw">
          <div className="dv-t dv-t-team" role="table" aria-label="Team">
            <div className="dv-tr dv-th" role="row">
              <SortHeads heads={tm.heads} />
            </div>
            {tm.rows.map((row, index) => (
              <div key={index} className="dv-tr" role="row">
                <span role="cell" className="dv-uc">
                  <img className="dv-av" src={row.av} alt="" />
                  <span>
                    <b>
                      {row.name}
                      {row.you ? <em className="dv-chip">You</em> : null}
                      {row.invited ? <em className="dv-chip">Invited</em> : null}
                    </b>
                    <small>{row.email}</small>
                  </span>
                </span>
                <span role="cell">
                  {row.fixed ? <span className="dv-role">{row.role}</span> : null}
                  {row.editable ? <DropdownField dropdown={row.roleDD} className="dd dv-dd " /> : null}
                </span>
                <span role="cell">
                  {row.tfaInv ? <span className="dv-muted">-</span> : null}
                  {row.tfaShow ? <em className={row.tfaCls}>{row.tfa}</em> : null}
                </span>
                <span role="cell" className="dv-muted">
                  {row.last}
                </span>
                <span role="cell" className="dv-acts">
                  {row.canRemove ? (
                    <button type="button" className="mini dv-danger" onClick={row.remove}>
                      Remove
                    </button>
                  ) : null}
                </span>
              </div>
            ))}
          </div>
        </div>
        <TablePager pager={tm.pager} />
      </section>
      <section className="dv-card dv-tcard">
        <div className="dv-ch">
          <h2 className="h-i">
            Roles
            <InfoTip tip="What each role can do. Owners can do everything, including deleting the app." />
          </h2>
        </div>
        <div className="dv-tw">
          <div className="dv-t dv-t-roles" role="table" aria-label="Role Permissions">
            <div className="dv-tr dv-th" role="row">
              <span role="columnheader">Permission</span>
              {tm.roleHeads.map((roleHead, index) => (
                <span key={index} role="columnheader">
                  {roleHead.r}
                </span>
              ))}
            </div>
            {tm.perms.map((perm, index) => (
              <div key={index} className="dv-tr" role="row">
                <span role="cell">{perm.k}</span>
                {perm.cells.map((cell, cellIndex) => (
                  <span key={cellIndex} role="cell">
                    {cell.on ? (
                      <span className="dv-yes" aria-label="Allowed">
                        <Icon size={14} stroke="2.6" join d="m5 12 5 5 9-10" />
                      </span>
                    ) : null}
                    {cell.off ? <span className="dv-no" aria-label="Not Allowed" /> : null}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

function TeamActions({ dev }: { dev: DevelopersViewModel }) {
  return (
    <button type="button" className="btn btn-primary dv-pa" onClick={dev.tm.invite}>
      <Icon join d="M12 5v14M5 12h14" />
      Invite Member
    </button>
  );
}

export const teamPage: ConsolePage = { Body: TeamPage, Actions: TeamActions };
