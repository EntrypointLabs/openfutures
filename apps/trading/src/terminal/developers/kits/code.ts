import {
  UP_DOWN_COLOURS,
  contrastOn,
  type InstallTarget,
  type Kit,
  type KitDensity,
  type KitExperience,
  type KitLayout,
  type KitMode,
  type KitProduct,
} from "@/terminal/developers/kits/catalog";

export interface KitSettings {
  mode: KitMode;
  accent: string;
  ud: string;
  r: number;
  den: KitDensity;
  chart: string;
  x: KitExperience;
  p: KitProduct;
  o: KitLayout;
}

export interface KitCodePart {
  t: string;
  s: string;
  c: string;
}

/** Install command, theme file and usage snippet for a kit with `settings`, in `target`'s idiom. */
export function kitCode(kit: Kit, settings: KitSettings, target: InstallTarget) {
  const id = kit.id;
  const name = kit.name;
  const accent = settings.accent;
  const onAccent = contrastOn(accent);
  const [up, down] = UP_DOWN_COLOURS[settings.ud as keyof typeof UP_DOWN_COLOURS] || [
    accent,
    "#5c5c5c",
  ];
  const dark = settings.mode === "dark";
  const hexDigits = (colour: string) => colour.slice(1).toUpperCase();
  const reactUsage = `import { Terminal } from "@/components/ultrafinance/${id}"

export default function Trade() {
  return (
    <Terminal
      publishableKey={process.env.NEXT_PUBLIC_ULTRAFINANCE_KEY}
      market="BTC-USD"
      product="${settings.p}"
      experience="${settings.x}"
      layout="${settings.o}"
    />
  )
}`;
  const cliInstall = "npx ultrafinance-ui@latest add " + id + " --target " + target;
  let install: string;
  let theme: string;
  let themeFile: string;
  let usage = reactUsage;
  if (target === "shadcn") {
    install = "npx shadcn@latest add https://ui.ultrafinance.xyz/r/" + id + ".json";
    themeFile = "app/globals.css";
    theme = `${dark ? ".dark" : ":root"} {
  --uf-accent: ${accent};
  --uf-accent-foreground: ${onAccent};
  --uf-up: ${up};
  --uf-down: ${down};
  --radius: ${settings.r}px;
  --uf-density: ${settings.den};
}`;
  } else if (target === "mui") {
    install = cliInstall;
    themeFile = "theme.ts";
    theme = `import { createTheme } from "@mui/material/styles"

export const theme = createTheme({
  palette: {
    mode: "${settings.mode}",
    primary: { main: "${accent}", contrastText: "${onAccent}" },
    success: { main: "${up}" },
    error: { main: "${down}" },
  },
  shape: { borderRadius: ${settings.r} },
})`;
  } else if (target === "chakra") {
    install = cliInstall;
    themeFile = "theme.ts";
    theme = `import { createSystem, defaultConfig } from "@chakra-ui/react"

export const system = createSystem(defaultConfig, {
  theme: {
    tokens: {
      colors: {
        accent: { value: "${accent}" },
        up: { value: "${up}" },
        down: { value: "${down}" },
      },
      radii: { kit: { value: "${settings.r}px" } },
    },
  },
})`;
  } else if (target === "mantine") {
    install = cliInstall;
    themeFile = "theme.ts";
    theme = `import { createTheme } from "@mantine/core"
import { generateColors } from "@mantine/colors-generator"

export const theme = createTheme({
  primaryColor: "accent",
  colors: {
    accent: generateColors("${accent}"),
    up: generateColors("${up}"),
    down: generateColors("${down}"),
  },
  defaultRadius: ${settings.r},
})`;
  } else if (target === "antd") {
    install = cliInstall;
    themeFile = "app/layout.tsx";
    theme = `import { ConfigProvider, theme } from "antd"

<ConfigProvider
  theme={{
    algorithm: theme.${dark ? "darkAlgorithm" : "defaultAlgorithm"},
    token: {
      colorPrimary: "${accent}",
      colorSuccess: "${up}",
      colorError: "${down}",
      borderRadius: ${settings.r},
    },
  }}
>
  {children}
</ConfigProvider>`;
  } else if (target === "tailwind") {
    install = cliInstall;
    themeFile = "app.css";
    theme = `@theme {
  --color-accent: ${accent};
  --color-accent-on: ${onAccent};
  --color-up: ${up};
  --color-down: ${down};
  --radius-kit: ${settings.r}px;
}`;
  } else if (target === "flutter") {
    install = `dart pub global activate ultrafinance_ui
ultrafinance_ui add ${id}`;
    themeFile = "lib/theme.dart";
    theme = `final theme = Ultra${name}Theme(
  brightness: Brightness.${settings.mode},
  accent: const Color(0xFF${hexDigits(accent)}),
  up: const Color(0xFF${hexDigits(up)}),
  down: const Color(0xFF${hexDigits(down)}),
  radius: ${settings.r},
  density: UltraDensity.${settings.den},
);`;
    usage = `${name}Terminal(
  publishableKey: const String.fromEnvironment("ULTRAFINANCE_KEY"),
  market: "BTC-USD",
  product: UltraProduct.${settings.p},
  experience: UltraExperience.${settings.x},
  layout: UltraLayout.${settings.o},
  theme: theme,
)`;
  } else {
    install = "https://github.com/ultrafinance/ui-swift";
    themeFile = "Theme.swift";
    theme = `let theme = UltraTheme.${id}
    .colorScheme(.${settings.mode})
    .accent(Color(hex: 0x${hexDigits(accent)}))
    .up(Color(hex: 0x${hexDigits(up)}))
    .down(Color(hex: 0x${hexDigits(down)}))
    .cornerRadius(${settings.r})
    .density(.${settings.den})`;
    usage = `${name}Terminal(
    publishableKey: Secrets.ultraFinanceKey,
    market: "BTC-USD",
    product: .${settings.p},
    experience: .${settings.x},
    layout: .${settings.o}
)
.ultraTheme(theme)`;
  }
  const parts: KitCodePart[] = [
    {
      t: target === "swift" ? "Add the Swift Package" : "Install",
      s:
        target === "swift"
          ? "File, Add Package Dependencies, then pick the Ultra" + name + " product"
          : "The source lands in your project and is yours to edit",
      c: install,
    },
    { t: "Theme", s: themeFile, c: theme },
    { t: "Use", s: "Markets stream over WebSockets, orders go to the REST API", c: usage },
  ];
  return { install, parts };
}
