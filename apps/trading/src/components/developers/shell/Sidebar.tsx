import { EnvSwitch } from "@/components/developers/shell/EnvSwitch";
import { Brand } from "@/components/developers/Brand";
import { Icon } from "@/components/developers/Icon";
import type { DevelopersViewModel } from "@/terminal/developers/viewModel";

/** Desktop sidebar: brand, organization switcher, environment switch and navigation. */
export function Sidebar({ dev }: { dev: DevelopersViewModel }) {
  return (
    <aside className="dv-side" aria-label="UltraFinance">
      <Brand />
      <div className="dd dv-org">
        <button
          type="button"
          className="dv-app dv-app-b"
          aria-haspopup="menu"
          aria-expanded={dev.acct.orgStr}
          aria-label="Switch Organization"
          onClick={dev.acct.toggleOrg}
        >
          <img className="dv-org-logo" src={dev.acct.logo} alt="" />
          <span className="dv-app-t">
            <b>{dev.app}</b>
            <small>{dev.acct.who}</small>
          </span>
          <Icon className="dv-org-c" size={14} join d="m7 9 5-5 5 5M7 15l5 5 5-5" />
        </button>
        {dev.acct.orgOpen ? (
          <>
            <button
              type="button"
              className="dd-scrim"
              aria-label="Close"
              onClick={dev.acct.closeOrg}
            />
            <div
              className="dd-menu dv-menu dv-org-m"
              role="menu"
              aria-label="Account and Organizations"
            >
              <div className="dv-org-me">
                <img className="dv-av" src={dev.acct.av} alt="" />
                <span className="dv-org-t">
                  <b>{dev.acct.name}</b>
                  <small>{dev.acct.email}</small>
                </span>
              </div>
              <span className="dv-org-h">Organizations</span>
              {dev.acct.orgs.map((org, index) => (
                <button
                  key={index}
                  type="button"
                  role="menuitemradio"
                  aria-checked={org.sel}
                  className={org.cls}
                  onClick={org.pick}
                >
                  <img className="dv-org-logo" src={org.logo} alt="" />
                  <span className="dv-org-t">
                    <b>{org.name}</b>
                    <small>{org.role}</small>
                  </span>
                  <Icon className="dd-tick" size={14} stroke="2.4" join d="m5 12 5 5 9-10" />
                </button>
              ))}
              <button
                type="button"
                role="menuitem"
                className="dd-opt dv-org-o dv-org-x"
                onClick={dev.acct.goSec}
              >
                <span className="dv-org-t">
                  <b>Account Security</b>
                </span>
              </button>
              <button
                type="button"
                role="menuitem"
                className="dd-opt dv-org-o"
                onClick={dev.acct.signOut}
              >
                <span className="dv-org-t">
                  <b>Sign Out</b>
                </span>
              </button>
            </div>
          </>
        ) : null}
      </div>
      <EnvSwitch dev={dev} />
      <nav className="dv-nav" aria-label="Sections">
        {dev.groups.map((group, index) => (
          <div key={index} className="dv-nav-g">
            <span className="dv-nav-t">{group.title}</span>
            {group.items.map((item, itemIndex) => (
              <button
                key={itemIndex}
                type="button"
                className={item.cls}
                aria-current={item.cur}
                onClick={item.go}
              >
                <Icon stroke="1.8" join d={item.ic} />
                <span>{item.label}</span>
                {item.hasBadge ? <em className={item.badgeCls}>{item.badge}</em> : null}
              </button>
            ))}
          </div>
        ))}
      </nav>
      <div className="dv-side-f">
        <button type="button" className="dv-nav-i" onClick={dev.openDocs}>
          <Icon
            stroke="1.8"
            join
            d="M4 5h7a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H4zM20 5h-6a3 3 0 0 0-3 3"
          />
          <span>API reference</span>
          <Icon size={15} stroke="1.8" join d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6" />
        </button>
        <button type="button" className="dv-nav-i" onClick={dev.exit}>
          <Icon stroke="1.8" join d="M10 7 5 12l5 5M5 12h14" />
          <span>Back to OpenFutures</span>
        </button>
      </div>
    </aside>
  );
}
