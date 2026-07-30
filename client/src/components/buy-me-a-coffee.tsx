import { useEffect } from "react";
import { useLocation } from "wouter";

export const BMC_PROFILE_URL = "https://www.buymeacoffee.com/localvocal";

const BMC_SCRIPT_SRC =
  "https://cdnjs.buymeacoffee.com/1.0.0/widget.prod.min.js";

/** Opens the floating BMC panel, or falls back to the profile page. */
export function openBuyMeACoffee(event?: { preventDefault?: () => void; stopPropagation?: () => void }) {
  event?.preventDefault?.();
  event?.stopPropagation?.();

  const button = document.getElementById("bmc-wbtn");
  if (button) {
    // BMC expands a full-screen overlay on open. Clicking it synchronously during
    // our button's click causes that same gesture to hit the overlay and close it
    // (leaving an invisible pointer-cursor layer). Defer until after this click.
    window.setTimeout(() => {
      document.getElementById("bmc-wbtn")?.click();
    }, 0);
    return;
  }
  window.open(BMC_PROFILE_URL, "_blank", "noopener,noreferrer");
}

function lockIframeScroll(iframe: HTMLIFrameElement) {
  iframe.setAttribute("scrolling", "no");
  iframe.style.overflow = "hidden";
}

function teardownBuyMeACoffee() {
  document.querySelector(`script[src="${BMC_SCRIPT_SRC}"]`)?.remove();
  document.querySelector('style[data-bmc-size="true"]')?.remove();
  document.getElementById("bmc-wbtn")?.remove();
  document.querySelectorAll('iframe[src*="buymeacoffee.com"]').forEach((el) => {
    el.remove();
  });
  // BMC also injects a wrapper + message bubble
  document.querySelectorAll("#bmc-close-btn").forEach((el) => {
    el.parentElement?.remove();
  });
}

/**
 * Site-wide Buy Me a Coffee floating widget. Skipped on /admin.
 */
export function BuyMeACoffeeWidget() {
  const [location] = useLocation();
  const enabled = !location.startsWith("/admin");

  useEffect(() => {
    if (!enabled) {
      teardownBuyMeACoffee();
      return;
    }

    const style = document.createElement("style");
    style.setAttribute("data-bmc-size", "true");
    // BMC sets height to viewport-120; size the panel to content and block
    // inner scrolling (their page has leftover whitespace below the CTA).
    style.textContent = `
      #bmc-iframe {
        height: 550px !important;
        min-height: 0 !important;
        max-height: 550px !important;
        overflow: hidden !important;
      }
      #bmc-iframe[style*="opacity: 0"],
      #bmc-iframe[style*="opacity:0"] {
        height: 0 !important;
        max-height: 0 !important;
      }
    `;
    document.head.appendChild(style);

    const observer = new MutationObserver(() => {
      const iframe = document.getElementById("bmc-iframe") as HTMLIFrameElement | null;
      if (iframe) lockIframeScroll(iframe);
    });
    observer.observe(document.body, { childList: true, subtree: true });

    let script = document.querySelector(
      `script[src="${BMC_SCRIPT_SRC}"]`,
    ) as HTMLScriptElement | null;

    if (!script) {
      script = document.createElement("script");
      script.src = BMC_SCRIPT_SRC;
      script.setAttribute("data-name", "BMC-Widget");
      script.setAttribute("data-cfasync", "false");
      script.setAttribute("data-id", "localvocal");
      script.setAttribute("data-description", "Support me on Buy me a coffee!");
      script.setAttribute("data-message", "");
      script.setAttribute("data-color", "#FF813F");
      script.setAttribute("data-position", "Right");
      script.setAttribute("data-x_margin", "18");
      script.setAttribute("data-y_margin", "18");
      script.async = true;
      // BMC waits for DOMContentLoaded, which already fired in a SPA
      script.onload = () => {
        window.dispatchEvent(
          new Event("DOMContentLoaded", { bubbles: true, cancelable: true }),
        );
        const iframe = document.getElementById("bmc-iframe") as HTMLIFrameElement | null;
        if (iframe) lockIframeScroll(iframe);
      };
      document.body.appendChild(script);
    } else {
      const iframe = document.getElementById("bmc-iframe") as HTMLIFrameElement | null;
      if (iframe) lockIframeScroll(iframe);
    }

    return () => {
      observer.disconnect();
      teardownBuyMeACoffee();
    };
  }, [enabled]);

  return null;
}
