import type { ChangeEvent } from "react";
import { kitCode, type KitSettings } from "@/terminal/developers/kits/code";
import {
  INSTALL_TARGETS,
  KIT_BLOCKS,
  KIT_SCREENS,
  KITS,
  normaliseHex,
  type InstallTarget,
  type Kit,
  type KitBlock,
  type KitChart,
  type KitDensity,
  type KitExperience,
  type KitId,
  type KitLayout,
  type KitMode,
  type KitProduct,
  type KitUpDown,
  type KitView,
} from "@/terminal/developers/kits/catalog";
import type { DevContext } from "@/terminal/developers/context";

type KitOverrides = Partial<{
  mode: KitMode;
  accent: string;
  ud: KitUpDown;
  r: number;
  den: KitDensity;
  chart: KitChart;
  x: KitExperience;
  p: KitProduct;
  o: KitLayout;
}>;

interface KitsState {
  dvKit?: KitId | null;
  kitView?: KitView;
  kitDev?: "d" | "m";
  kitTab?: "preview" | "code";
  kitTarget?: InstallTarget;
  kitPanelOff?: boolean;
  kitHexD?: string | null;
  kitK?: Partial<Record<KitId, KitOverrides>>;
  kitGX?: KitExperience;
  kitGTab?: "kits" | "blocks";
}

/** Which screens a gallery tile shows: desktop, then phone. */
const TILE_SCREENS: Record<KitId, [KitView, KitView]> = {
  harbor: ["trade", "trade"],
  citrus: ["trade", "portfolio"],
  graphite: ["trade", "trade"],
  signal: ["predict", "predict"],
  paper: ["trade", "copy"],
};

/** The kit each block is shown in on the Blocks tab. */
const BLOCK_KITS: Record<KitBlock, KitId> = {
  "b-swap": "harbor",
  "b-book": "signal",
  "b-ticket": "graphite",
  "b-lite": "citrus",
  "b-event": "harbor",
  "b-chart": "paper",
  "b-pos": "signal",
  "b-leader": "graphite",
};

const ACCENT_PRESETS = [
  "#7c8cf0",
  "#2a43ff",
  "#3b9eea",
  "#7be38a",
  "#2f6b55",
  "#f5a524",
  "#ef5da8",
  "#f4f4f0",
];

const MAX_CORNER = 28;

interface Knob {
  label: string;
  cls: string;
  isSeg: boolean;
  isDd: boolean;
  isRange: boolean;
  isColor: boolean;
  opts: SegmentOption[];
  dd: ReturnType<DevContext["dropdown"]> | null;
  val?: string;
  txt?: string;
  fill?: string;
  onRange?: (event: ChangeEvent<HTMLInputElement>) => void;
  hex?: string;
  onHex?: (event: ChangeEvent<HTMLInputElement>) => void;
  sws: { c: string; cls: string; pressed: "true" | "false"; pick: () => void }[];
}

interface SegmentOption {
  label: string;
  n: string;
  cls: string;
  pressed: "true" | "false";
  pick: () => void;
}

function segment<Value extends string>(
  choices: [Value, string, string?][],
  current: string,
  pick: (value: Value) => void,
): SegmentOption[] {
  return choices.map(([value, label, count]) => {
    const on = value === current;
    return {
      label,
      n: count || "",
      cls: on ? "is-on" : "",
      pressed: on ? "true" : "false",
      pick: () => pick(value),
    };
  });
}

function knob(fields: Partial<Knob> & { label: string }): Knob {
  return {
    cls: "kn" + (fields.isColor ? " kn-c" : fields.isRange ? " kn-r" : ""),
    isSeg: false,
    isDd: false,
    isRange: false,
    isColor: false,
    opts: [],
    dd: null,
    sws: [],
    ...fields,
  };
}

/** The UI kits gallery and a kit's detail view. */
export function buildKitsPage(ctx: DevContext) {
  const state = ctx.stateOf<KitsState>();
  const overrides = state.kitK || {};
  const kit = ctx.page === "kits" && state.dvKit ? KITS.find((k) => k.id === state.dvKit) : undefined;
  const galleryExperience = state.kitGX || "pro";
  const galleryTab = state.kitGTab || "kits";

  const settingsOf = (target: Kit): KitSettings => {
    const own = overrides[target.id] || {};
    return {
      mode: own.mode || target.mode,
      accent: own.accent || target.accent,
      ud: own.ud || target.ud,
      r: own.r == null ? target.r : own.r,
      den: own.den || "comfortable",
      chart: own.chart || target.chart,
      x: own.x || galleryExperience,
      p: own.p || "perps",
      o: own.o || target.o,
    };
  };
  const signature = (
    target: Kit,
    device: "d" | "m",
    view: KitView,
    extra?: Partial<KitSettings>,
  ) => {
    const settings = { ...settingsOf(target), ...extra };
    return JSON.stringify({
      k: target.id,
      d: device,
      v: view,
      m: settings.mode,
      a: settings.accent,
      u: settings.ud,
      r: settings.r,
      n: settings.den,
      c: settings.chart,
      x: settings.x,
      p: settings.p,
      o: settings.o,
    });
  };
  const customise = (id: KitId, patch: KitOverrides) => {
    const next = { ...(ctx.latestOf<KitsState>().kitK || {}) };
    next[id] = { ...(next[id] || {}), ...patch };
    ctx.setState({ kitK: next, ddOpen: null });
  };
  const open = (id: KitId, view?: KitView) => () => {
    ctx.setState({
      dvKit: id,
      kitView: view || "trade",
      kitDev: "d",
      kitTab: "preview",
      kitHexD: null,
      ddOpen: null,
    });
    const main = document.querySelector(".dv-main");
    if (main) {
      main.scrollTop = 0;
    }
  };

  const list = {
    isList: !kit,
    isDetail: !!kit,
    back: () => ctx.setState({ dvKit: null, ddOpen: null, kitHexD: null }),
    gx: segment(
      [
        ["pro", "Pro"],
        ["lite", "Lite"],
      ],
      galleryExperience,
      (value) => ctx.setState({ kitGX: value }),
    ),
    gtabs: segment(
      [
        ["kits", "Kits", String(KITS.length)],
        ["blocks", "Blocks", String(KIT_BLOCKS.length)],
      ],
      galleryTab,
      (value) => ctx.setState({ kitGTab: value }),
    ),
    gKits: galleryTab === "kits",
    gBlocks: galleryTab === "blocks",
    tiles: KITS.map((target) => {
      const [desktopView, phoneView] = TILE_SCREENS[target.id];
      return {
        name: target.name,
        tag: target.tag,
        aria: "Open the " + target.name + " kit",
        dSig: signature(target, "d", desktopView, { x: galleryExperience }),
        mSig: signature(target, "m", phoneView, {
          x: galleryExperience,
          o: target.id === "graphite" ? "mirror" : target.o,
        }),
        open: open(target.id, "trade"),
      };
    }),
    blocks: KIT_BLOCKS.map(([block, name]) => {
      const host = KITS.find((target) => target.id === BLOCK_KITS[block]) || KITS[0];
      return {
        name,
        cls: "kg-tile kg-b" + (block === "b-chart" || block === "b-pos" ? " is-w" : ""),
        kit: "Shown in " + host.name,
        aria: "Open " + name + " in the " + host.name + " kit",
        sig: signature(host, "d", block),
        open: open(host.id, block),
      };
    }),
  };
  if (!kit) {
    return { kit: { ...list, d: null } };
  }

  const settings = settingsOf(kit);
  const view = state.kitView || "trade";
  const isBlock = view.indexOf("b-") === 0;
  const device = isBlock ? "d" : state.kitDev || "d";
  const tab = state.kitTab || "preview";
  const target = state.kitTarget || "shadcn";
  const panelOn = !state.kitPanelOff;
  const hexDraft = state.kitHexD != null ? state.kitHexD : settings.accent;
  const hasProduct =
    view === "trade" || view === "b-ticket" || view === "b-lite" || view === "b-chart" || view === "b-pos";
  const hasLayout = !isBlock && (view === "trade" || view === "predict");

  const knobs: Knob[] = [
    knob({
      label: "Experience",
      isSeg: true,
      opts: segment(
        [
          ["pro", "Pro"],
          ["lite", "Lite"],
        ],
        settings.x,
        (value) => customise(kit.id, { x: value }),
      ),
    }),
  ];
  if (hasProduct) {
    knobs.push(
      knob({
        label: "Product",
        isSeg: true,
        opts: segment(
          [
            ["perps", "Perps"],
            ["spot", "Spot"],
          ],
          settings.p,
          (value) => customise(kit.id, { p: value }),
        ),
      }),
    );
  }
  if (hasLayout) {
    knobs.push(
      knob({
        label: "Layout",
        isDd: true,
        dd: ctx.dropdown<KitLayout>(
          "kitO",
          "Layout",
          device === "m"
            ? [
                { v: "classic", label: "Chart, then book" },
                { v: "mirror", label: "Ticket Beside Book" },
                { v: "wide", label: "Chart First" },
              ]
            : [
                { v: "classic", label: "Ticket Right" },
                { v: "mirror", label: "Ticket Left" },
                { v: "wide", label: "Wide Chart" },
              ],
          settings.o,
          (value) => customise(kit.id, { o: value }),
        ),
      }),
    );
  }
  knobs.push(
    knob({
      label: "Mode",
      isSeg: true,
      opts: segment(
        [
          ["dark", "Dark"],
          ["light", "Light"],
        ],
        settings.mode,
        (value) => customise(kit.id, { mode: value }),
      ),
    }),
    knob({
      label: "Accent",
      isColor: true,
      hex: hexDraft,
      onHex: (event) => {
        const typed = event.target.value;
        const accent = normaliseHex(typed);
        if (accent) {
          const next = { ...(ctx.latestOf<KitsState>().kitK || {}) };
          next[kit.id] = { ...(next[kit.id] || {}), accent };
          ctx.setState({ kitHexD: typed, kitK: next });
        } else {
          ctx.setState({ kitHexD: typed });
        }
      },
      sws: ACCENT_PRESETS.map((colour) => {
        const on = colour === settings.accent;
        return {
          c: colour,
          cls: "kn-s" + (on ? " is-on" : ""),
          pressed: on ? ("true" as const) : ("false" as const),
          pick: () => {
            ctx.setState({ kitHexD: null });
            customise(kit.id, { accent: colour });
          },
        };
      }),
    }),
    knob({
      label: "Up and Down",
      isDd: true,
      dd: ctx.dropdown<KitUpDown>(
        "kitUd",
        "Up and Down Colours",
        [
          { v: "gr", label: "Green and Red" },
          { v: "br", label: "Blue and Red" },
          { v: "to", label: "Teal and Orange" },
          { v: "ag", label: "Accent and Grey" },
        ],
        settings.ud,
        (value) => customise(kit.id, { ud: value }),
      ),
    }),
    knob({
      label: "Chart",
      isSeg: true,
      opts: segment(
        [
          ["candles", "Candles"],
          ["line", "Line"],
        ],
        settings.chart,
        (value) => customise(kit.id, { chart: value }),
      ),
    }),
    knob({
      label: "Corner",
      isRange: true,
      val: String(settings.r),
      txt: settings.r + "px",
      fill: ((settings.r / MAX_CORNER) * 100).toFixed(0),
      onRange: (event) =>
        customise(kit.id, {
          r: Math.max(0, Math.min(MAX_CORNER, parseInt(event.target.value, 10) || 0)),
        }),
    }),
    knob({
      label: "Density",
      isSeg: true,
      opts: segment(
        [
          ["comfortable", "Roomy"],
          ["compact", "Compact"],
        ],
        settings.den,
        (value) => customise(kit.id, { den: value }),
      ),
    }),
  );

  const code = kitCode(kit, settings, target);
  const targetName = (INSTALL_TARGETS.find(([id]) => id === target) || INSTALL_TARGETS[0])[1];
  const ownOverrides = overrides[kit.id];

  ctx.header.title = kit.name;
  ctx.header.help = kit.tag + " " + ctx.header.help;

  return {
    kit: {
      ...list,
      d: {
        cls: "kd" + (panelOn ? "" : " is-wide"),
        name: kit.name,
        tag: kit.tag,
        knobs,
        panelOn,
        panelLbl: panelOn ? "Hide Controls" : "Show Controls",
        togglePanel: () => ctx.setState({ kitPanelOff: panelOn, ddOpen: null }),
        view: ctx.dropdown<KitView>(
          "kitView",
          "Screen",
          [...KIT_SCREENS, ...KIT_BLOCKS].map(([id, label]) => ({
            v: id,
            label: id.indexOf("b-") === 0 ? "Block: " + label : label,
          })),
          view,
          (value) => ctx.setState({ kitView: value }),
        ),
        hasDev: !isBlock,
        devs: segment(
          [
            ["d", "Desktop"],
            ["m", "Mobile"],
          ],
          device,
          (value) => ctx.setState({ kitDev: value }),
        ),
        tabs: segment(
          [
            ["preview", "Preview"],
            ["code", "Code"],
          ],
          tab,
          (value) => ctx.setState({ kitTab: value, ddOpen: null }),
        ),
        isPreview: tab === "preview",
        isCode: tab === "code",
        sig: signature(kit, device, view),
        fit: (isBlock ? "in" : device === "m" ? "h" : "w") as "in" | "h" | "w",
        mCls: "kd-m" + (isBlock ? " is-b" : device === "m" ? " is-m" : ""),
        parts: code.parts.map((part) => ({
          ...part,
          aria: "Copy " + part.t.toLowerCase(),
          copy: ctx.copy(part.c, part.t + " copied"),
        })),
        target: ctx.dropdown<InstallTarget>(
          "kitTarget",
          "Install Target",
          INSTALL_TARGETS.map(([id, label]) => ({ v: id, label })),
          target,
          (value) => ctx.setState({ kitTarget: value }),
        ),
        copyInstall: ctx.copy(code.install.replace("\n", " && "), targetName + " install command copied"),
        resetDis: !ownOverrides || !Object.keys(ownOverrides).length,
        reset: () => {
          const next = { ...(ctx.latestOf<KitsState>().kitK || {}) };
          delete next[kit.id];
          ctx.setState({ kitK: next, kitHexD: null, ddOpen: null });
          ctx.showToast(kit.name + " is back to its defaults.");
        },
        box: [
          {
            k: "Screens",
            v: "Terminal, Predictions, Markets, Portfolio, Swap and Copy Trading, each for desktop and mobile",
          },
          { k: "Products", v: "Perps, spot and prediction markets" },
          {
            k: "Experiences",
            v: "Pro with an order book and order types, and Lite with an amount and one tap",
          },
          {
            k: "Layouts",
            v: "Ticket right, ticket left or wide chart on desktop, and three arrangements on mobile",
          },
          { k: "Targets", v: INSTALL_TARGETS.map(([, label]) => label).join(", ") },
          { k: "Data", v: "REST and WebSockets with your publishable key. No SDK underneath." },
        ],
      },
    },
  };
}
