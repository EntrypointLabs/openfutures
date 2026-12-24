import type { ReactNode } from "react";
import type { DevelopersViewModel } from "@/terminal/developers/viewModel";

export type ConsolePageComponent = (props: { dev: DevelopersViewModel }) => ReactNode;

/** What one console page contributes to the shell. */
export interface ConsolePage {
  Body: ConsolePageComponent;
  /** Buttons at the right of the page header. */
  Actions?: ConsolePageComponent;
  /** "Back to list" button above the title, for pages with a detail view. */
  Back?: ConsolePageComponent;
}
