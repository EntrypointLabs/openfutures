import type { ChangeEvent } from "react";
import { DEFAULT_POLICIES, type UserPolicies } from "@/data/developers";
import { countryFlag } from "@/data/developersFlags";
import type { DevContext } from "@/terminal/developers/context";
import { formatInt } from "@/terminal/developers/format";

type PolicySection = "tiers" | "caps" | "regions" | "wd";

interface PoliciesState {
  /** The section being edited; only one card of the console is editable at a time. */
  dvPolEdit?: PolicySection | null;
  /** Unsaved copy of the policies while a section is being edited. */
  dvPolD?: UserPolicies | null;
  /** The Settings card being edited, which locks these sections too. */
  dvEdit?: string | null;
}

const SECTION_TITLES: Record<PolicySection, string> = {
  tiers: "Access by KYC Tier",
  caps: "Leverage Caps",
  regions: "Blocked Regions",
  wd: "Withdrawal Rules",
};

const BLOCKABLE_REGIONS = [
  "Canada",
  "United Kingdom",
  "Singapore",
  "Japan",
  "Russia",
  "Belarus",
  "Myanmar",
];

type InputEvent = ChangeEvent<HTMLInputElement>;

function parseNumber(text: string): number {
  const value = parseFloat(String(text).replace(/,/g, ""));
  return isFinite(value) ? value : 0;
}

const clampLeverage = (text: string) => Math.max(1, Math.min(100, parseNumber(text)));

function clonePolicies(policies: UserPolicies): UserPolicies {
  return JSON.parse(JSON.stringify(policies));
}

/** KYC tier access, leverage caps, blocked regions and withdrawal rules. */
export function buildPoliciesPage(ctx: DevContext) {
  const state = ctx.stateOf<PoliciesState>();
  const latest = () => ctx.latestOf<PoliciesState>();
  const saved = ctx.policies;
  const shown = state.dvPolD || saved;
  const dirty = !!state.dvPolD && JSON.stringify(state.dvPolD) !== JSON.stringify(saved);
  const editing = state.dvPolEdit || null;
  const anyEditing = !!editing || !!state.dvEdit;

  const editDraft = (change: (draft: UserPolicies) => void) => {
    const draft = clonePolicies(latest().dvPolD || latest().dvPol || DEFAULT_POLICIES);
    change(draft);
    ctx.setState({ dvPolD: draft });
  };

  const section = (id: PolicySection, extraClass = "") => {
    const on = editing === id;
    return {
      on,
      view: !on,
      dis: anyEditing && !on,
      cls: "dv-card" + extraClass + (on ? " is-editing" : ""),
      edit: () =>
        ctx.setState({
          dvPolEdit: id,
          dvPolD: clonePolicies(latest().dvPol || DEFAULT_POLICIES),
          dvEdit: null,
          ddOpen: null,
        }),
    };
  };

  const unblocked = BLOCKABLE_REGIONS.filter(
    (country) => !shown.regions.some((region) => region[0] === country),
  );

  const pol = {
    e: {
      tiers: section("tiers", " dv-tcard"),
      caps: section("caps"),
      regions: section("regions"),
      wd: section("wd"),
    },
    cancel: () => ctx.setState({ dvPolEdit: null, dvPolD: null, ddOpen: null }),
    saveDis: !dirty,
    save: () => {
      const draft = latest().dvPolD;
      if (!draft) {
        return;
      }
      const title = SECTION_TITLES[latest().dvPolEdit as PolicySection] || "Policies";
      ctx.update(
        { dvPol: clonePolicies(draft), dvPolD: null, dvPolEdit: null, ddOpen: null },
        "Updated " + title.charAt(0).toLowerCase() + title.slice(1),
        ctx.appName,
        title + " saved. Changes apply to new orders and withdrawals right away.",
      );
    },
    tiers: shown.tiers.map((tier, index) => ({
      name: "Tier " + tier.t,
      req: tier.req,
      spot: ctx.switchState(tier.spot),
      perps: ctx.switchState(tier.perps),
      spotOn: !!tier.spot,
      spotOff: !tier.spot,
      perpsOn: !!tier.perps,
      perpsOff: !tier.perps,
      wd: String(tier.wd),
      wdTxt: formatInt(tier.wd),
      lev: String(tier.lev),
      levTxt: tier.perps ? String(tier.lev) : "-",
      levDis: !tier.perps,
      toggleSpot: () =>
        editDraft((draft) => {
          draft.tiers[index].spot = !draft.tiers[index].spot;
        }),
      togglePerps: () =>
        editDraft((draft) => {
          draft.tiers[index].perps = !draft.tiers[index].perps;
        }),
      onWd: (event: InputEvent) => {
        const text = event.target.value;
        editDraft((draft) => {
          draft.tiers[index].wd = parseNumber(text);
        });
      },
      onLev: (event: InputEvent) => {
        const text = event.target.value;
        editDraft((draft) => {
          draft.tiers[index].lev = clampLeverage(text);
        });
      },
    })),
    cap: String(shown.cap),
    capFill: ((shown.cap / 100) * 100).toFixed(0),
    onCap: (event: InputEvent) => {
      const text = event.target.value;
      editDraft((draft) => {
        draft.cap = clampLeverage(text);
      });
    },
    caps: Object.keys(shown.caps).map((category) => ({
      cat: category,
      v: String(shown.caps[category]),
      on: (event: InputEvent) => {
        const text = event.target.value;
        editDraft((draft) => {
          draft.caps[category] = clampLeverage(text);
        });
      },
    })),
    regPager: ctx.paginate(
      "dv-regs",
      shown.regions.map(([country, products], index) => ({
        name: country,
        scope: products,
        flag: countryFlag(country),
        remove: () =>
          editDraft((draft) => {
            draft.regions.splice(index, 1);
          }),
      })),
      6,
    ),
    addRegion: ctx.dropdown(
      "dv-addreg",
      "Block a Region",
      [
        { v: "", label: "Block a Region" },
        ...unblocked.map((country) => ({ v: country, label: country, img: countryFlag(country) })),
      ],
      "",
      (country) => {
        if (country) {
          editDraft((draft) => {
            draft.regions.push([country, "All Products"]);
          });
        }
      },
    ),
    cooldown: String(shown.cooldown),
    cooldownTxt: formatInt(shown.cooldown),
    onCooldown: (event: InputEvent) => {
      const text = event.target.value;
      editDraft((draft) => {
        draft.cooldown = parseNumber(text);
      });
    },
    allow: ctx.switchState(shown.allowlist),
    allowTxt: shown.allowlist ? "On" : "Off",
    toggleAllow: () =>
      editDraft((draft) => {
        draft.allowlist = !draft.allowlist;
      }),
    review: String(shown.review),
    reviewTxt: formatInt(shown.review),
    onReview: (event: InputEvent) => {
      const text = event.target.value;
      editDraft((draft) => {
        draft.review = parseNumber(text);
      });
    },
  };

  return { pol };
}
