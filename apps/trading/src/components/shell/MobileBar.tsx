import type { TerminalViewModel } from "@/terminal/types";

export function MobileBar({ vm }: { vm: TerminalViewModel }) {
  return (
    <div className="mobile-bar">
      <button type="button" className="cta long" onClick={vm.sheetLong}>
        {vm.mbar?.l}
      </button>
      <button type="button" className="cta short" onClick={vm.sheetShort}>
        {vm.mbar?.s}
      </button>
    </div>
  );
}
