import { useLayoutEffect, useRef } from "react";
import { kitPreviewHtml } from "@/terminal/developers/kits/preview";
import type { KitPreviewSignature } from "@/terminal/developers/kits/catalog";

export type KitFitMode = "css" | "w" | "h" | "in";

interface MountedElement extends HTMLElement {
  kitSignature?: string;
  kitFit?: string;
}

/** Scales the preview inside `host` to its width, its height, or to fit within it. */
function fitPreview(host: MountedElement, fit: KitFitMode, regenerated: boolean) {
  const preview = host.firstElementChild as HTMLElement | null;
  if (!preview || fit === "css") {
    return;
  }
  const width = host.clientWidth;
  const height = host.clientHeight;
  const key = fit + ":" + width + ":" + height;
  if (!regenerated && host.kitFit === key) {
    return;
  }
  host.kitFit = key;
  const designWidth = Number(preview.getAttribute("data-w"));
  const designHeight = Number(preview.getAttribute("data-h"));
  let scale = 1;
  if (fit === "w" && designWidth) {
    scale = width / designWidth;
  } else if (fit === "h" && designHeight) {
    scale = height / designHeight;
  } else if (fit === "in") {
    preview.style.zoom = "1";
    const naturalWidth = preview.offsetWidth || 1;
    const naturalHeight = preview.offsetHeight || 1;
    scale = Math.min(1, (width - 32) / naturalWidth, (height - 24) / naturalHeight);
  }
  if (scale > 0 && isFinite(scale)) {
    preview.style.zoom = scale.toFixed(4);
  }
}

/**
 * A static kit preview. The markup is generated once per signature and written straight into
 * the element, then zoomed to fit; React never renders its children.
 */
export function KitMount({
  as: Tag = "div",
  className,
  signature,
  fit,
}: {
  as?: "div" | "span";
  className?: string;
  signature: string;
  fit: KitFitMode;
}) {
  const ref = useRef<HTMLDivElement & HTMLSpanElement & MountedElement>(null);

  useLayoutEffect(() => {
    const host = ref.current;
    if (!host) {
      return;
    }
    let regenerated = false;
    if (host.kitSignature !== signature) {
      let parsed: KitPreviewSignature | null = null;
      try {
        parsed = JSON.parse(signature);
      } catch {
        parsed = null;
      }
      if (!parsed) {
        return;
      }
      host.innerHTML = kitPreviewHtml(parsed);
      host.kitSignature = signature;
      regenerated = true;
    }
    fitPreview(host, fit, regenerated);
    if (fit === "css" || typeof ResizeObserver === "undefined") {
      return;
    }
    const observer = new ResizeObserver(() => fitPreview(host, fit, false));
    observer.observe(host);
    return () => observer.disconnect();
  }, [signature, fit]);

  return Tag === "span" ? (
    <span ref={ref} className={className} data-kit-mount={signature} data-fit={fit} />
  ) : (
    <div ref={ref} className={className} data-kit-mount={signature} data-fit={fit} />
  );
}
