import { useEffect } from "react";

let locks = 0;

/** Stops the page behind an overlay from scrolling for as long as `locked` is true. */
export function useScrollLock(locked: boolean) {
  useEffect(() => {
    if (!locked) {
      return;
    }
    locks++;
    document.documentElement.classList.add("pm-lock");
    return () => {
      locks--;
      if (!locks) {
        document.documentElement.classList.remove("pm-lock");
      }
    };
  }, [locked]);
}
