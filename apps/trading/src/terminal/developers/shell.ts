import { NAV_GROUPS, NAV_ICONS, type PageId } from "@/data/developers";
import { orgLogo } from "@/data/developersOrgs";
import { faceAvatar } from "@/lib/faceAvatar";
import { memberOrganizations } from "@/terminal/developers/auth";
import type { DevContext } from "@/terminal/developers/context";
import type { StatePatch } from "@/terminal/developers/state";

/** Every draft and detail view a page may have open; leaving the page drops them. */
const PAGE_LOCAL_STATE: StatePatch = {
  ddOpen: null,
  dvHookOpen: null,
  dvEdit: null,
  dvPolEdit: null,
  dvPolD: null,
  dvApvD: null,
  dvNameDraft: null,
  dvSecEdit: null,
  dvSecD: null,
  dvDomAdd: false,
  dvOrgMenu: false,
  dvAgent: null,
  dvAgEdit: null,
  dvAgD: null,
  dvMcpEdit: false,
  dvMcpD: null,
  dvKit: null,
  kitHexD: null,
  dvCpEdit: null,
  dvCpD: null,
};

/** Organizations the member can switch to, the current one first when it is new. */
export function switchableOrganizations(ctx: DevContext) {
  const organizations = memberOrganizations(ctx.state).map(({ name, role }) => ({ name, role }));
  if (organizations.every((organization) => organization.name !== ctx.appName)) {
    organizations.unshift({ name: ctx.appName, role: ctx.state.dvOrgRole || "Owner" });
  }
  const deleted = ctx.state.dvGone || [];
  return organizations.filter((organization) => deleted.indexOf(organization.name) < 0);
}

/** Organizations left to fall back to when the current one is deleted. */
export function otherOrganizations(ctx: DevContext) {
  return switchableOrganizations(ctx).filter((organization) => organization.name !== ctx.appName);
}

function badgeCount(ctx: DevContext, page: PageId): number {
  switch (page) {
    case "treasury":
      return ctx.pendingMoves;
    case "webhooks":
      return ctx.failingHooks;
    case "agents":
      return ctx.agentRequests;
    default:
      return 0;
  }
}

/** The signed-in frame: brand, organization switcher, environment switch and navigation. */
export function buildShell(ctx: DevContext) {
  const { state, latest, setState, showToast, env, isLive, page, appName } = ctx;

  const pickEnv = (target: "test" | "live") => () =>
    setState({ dvEnv: target, ddOpen: null, dvHookOpen: null, dvRevealSk: false });

  const groups = NAV_GROUPS.map(([title, pages]) => ({
    title,
    items: pages.map(([id, label]) => {
      const isCurrent = id === page;
      const badge = badgeCount(ctx, id);
      return {
        label,
        ic: NAV_ICONS[id],
        cls: "dv-nav-i" + (isCurrent ? " is-on" : ""),
        cur: isCurrent ? ("page" as const) : ("false" as const),
        badge: badge ? String(badge) : "",
        hasBadge: !!badge,
        badgeCls: "dv-badge" + (id === "webhooks" ? " bad" : ""),
        go: () => {
          setState({ dvPage: id, ...PAGE_LOCAL_STATE });
          const main = document.querySelector(".dv-main");
          if (main) {
            main.scrollTop = 0;
          }
        },
      };
    }),
  }));

  const role = state.dvOrgRole || "Owner";
  const memberName = state.auName ? String(state.auName).trim() : ctx.me;
  const signOut = () => {
    clearTimeout(ctx.terminal._auT);
    setState({
      dvAuthed: false,
      auStep: "start",
      auMode: "in",
      auCode: "",
      auErr: "",
      auBusy: "",
      auTries: 0,
      dvOrgMenu: false,
      ddOpen: null,
      dvSheet: null,
      dvSecEdit: null,
      dvSecD: null,
      dvEdit: null,
      dvPolEdit: null,
    });
  };

  return {
    env,
    isLive,
    isTest: !isLive,
    app: appName,
    appInit: appName.charAt(0).toUpperCase(),
    page,
    shellCls: "dv" + (isLive ? " is-live" : " is-test"),
    exit: () => setState({ screen: ctx.isMobile ? "home" : "detail", dvSheet: null, ddOpen: null }),
    envTest: {
      cls: "dv-env-o" + (isLive ? "" : " is-on"),
      pressed: isLive ? ("false" as const) : ("true" as const),
      pick: pickEnv("test"),
    },
    envLive: {
      cls: "dv-env-o" + (isLive ? " is-on" : ""),
      pressed: isLive ? ("true" as const) : ("false" as const),
      pick: pickEnv("live"),
    },
    groups,
    flat: groups.flatMap((group) => group.items),
    openDocs: () => {
      try {
        window.open("https://docs.ultrafinance.xyz/api-reference", "_blank", "noopener");
      } catch {
        // a blocked popup still gets the toast
      }
      showToast("Opening docs.ultrafinance.xyz");
    },
    acct: {
      logo: orgLogo(appName),
      name: memberName,
      email: state.auSignedEmail || "kai@halomarkets.app",
      av: faceAvatar(ctx.me),
      role,
      who: memberName + ", " + role,
      goSec: () =>
        setState({
          dvOrgMenu: false,
          dvPage: "security",
          dvSheet: null,
          dvEdit: null,
          dvPolEdit: null,
          dvSecEdit: null,
          dvSecD: null,
        }),
      orgOpen: !!state.dvOrgMenu,
      orgStr: state.dvOrgMenu ? ("true" as const) : ("false" as const),
      toggleOrg: () => setState({ dvOrgMenu: !latest().dvOrgMenu }),
      closeOrg: () => setState({ dvOrgMenu: false }),
      orgs: switchableOrganizations(ctx).map((organization) => {
        const isCurrent = organization.name === appName;
        return {
          name: organization.name,
          logo: orgLogo(organization.name),
          role: organization.role,
          sel: isCurrent ? ("true" as const) : ("false" as const),
          cls: "dd-opt dv-org-o" + (isCurrent ? " is-on" : ""),
          pick: () => {
            if (isCurrent) {
              setState({ dvOrgMenu: false });
              return;
            }
            setState({
              dvOrgMenu: false,
              dvAppName: organization.name,
              dvOrgRole: organization.role,
              dvPage: "overview",
            });
            showToast("Switched to " + organization.name + ".");
          },
        };
      }),
      signOut,
    },
  };
}
