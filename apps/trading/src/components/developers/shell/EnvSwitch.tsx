import type { DevelopersViewModel } from "@/terminal/developers/viewModel";

/** Test / Live switch; every console page shows the data of the selected environment. */
export function EnvSwitch({ dev, small }: { dev: DevelopersViewModel; small?: boolean }) {
  return (
    <div className={small ? "dv-env sm" : "dv-env"} role="group" aria-label="Environment">
      <button
        type="button"
        className={dev.envTest.cls}
        aria-pressed={dev.envTest.pressed}
        onClick={dev.envTest.pick}
      >
        <i className="dv-dot t" />
        Test
      </button>
      <button
        type="button"
        className={dev.envLive.cls}
        aria-pressed={dev.envLive.pressed}
        onClick={dev.envLive.pick}
      >
        <i className="dv-dot l" />
        Live
      </button>
    </div>
  );
}
