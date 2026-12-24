import { InfoTip } from "@/components/common/InfoTip";
import { CONSOLE_PAGES } from "@/components/developers/pages";
import { SheetHost } from "@/components/developers/sheets/SheetHost";
import { MobileTop, TestBar } from "@/components/developers/shell/MobileTop";
import { Sidebar } from "@/components/developers/shell/Sidebar";
import type { DevelopersViewModel } from "@/terminal/developers/viewModel";

/** The signed-in console: sidebar, header and the selected page, with the shared sheet on top. */
export function ConsoleShell({ dev }: { dev: DevelopersViewModel }) {
  const { Body, Actions, Back } = CONSOLE_PAGES[dev.page];
  return (
    <div className={dev.shellCls}>
      <Sidebar dev={dev} />
      <div className="dv-main">
        <MobileTop dev={dev} />
        {dev.isTest ? <TestBar /> : null}
        <div className="dv-inner">
          <div className="dv-ph">
            {Back ? <Back dev={dev} /> : null}
            <h1 className="h-i">
              {dev.title}
              <InfoTip tip={dev.help} />
            </h1>
            <div className="dv-ph-a">{Actions ? <Actions dev={dev} /> : null}</div>
          </div>
          <Body dev={dev} />
        </div>
      </div>
      {dev.sheetOpen ? <SheetHost dev={dev} /> : null}
    </div>
  );
}
