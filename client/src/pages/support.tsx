import { useEffect } from "react";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Coffee } from "lucide-react";

const KOFI_EMBED_URL =
  "https://ko-fi.com/localvocal/?hidefeed=true&widget=true&embed=true";

const BMC_SCRIPT_SRC =
  "https://cdnjs.buymeacoffee.com/1.0.0/widget.prod.min.js";

export default function Support() {
  useEffect(() => {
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

    const lockIframeScroll = (iframe: HTMLIFrameElement) => {
      iframe.setAttribute("scrolling", "no");
      iframe.style.overflow = "hidden";
    };

    const observer = new MutationObserver(() => {
      const iframe = document.getElementById("bmc-iframe") as HTMLIFrameElement | null;
      if (iframe) lockIframeScroll(iframe);
    });
    observer.observe(document.body, { childList: true, subtree: true });

    const existing = document.querySelector(
      `script[src="${BMC_SCRIPT_SRC}"]`,
    ) as HTMLScriptElement | null;

    let script = existing;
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
      style.remove();
      script?.remove();
      document.getElementById("bmc-wbtn")?.remove();
      document.querySelectorAll('iframe[src*="buymeacoffee.com"]').forEach((el) => {
        el.remove();
      });
    };
  }, []);

  return (
    <div className="min-h-screen bg-white text-gray-900">
      <Header />

      <section className="bg-gradient-to-r from-[#688799] to-[#1B303C] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex justify-center mb-4">
            <Coffee className="h-10 w-10 text-gold" aria-hidden="true" />
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-4">
            Buy Us a Coffee
          </h1>
          <p className="text-xl text-gray-200 max-w-2xl mx-auto">
            Local Vocal is a labor of love. If the directory has helped you find your next
            ensemble, a coffee keeps the lights on — and the caffeine flowing.
          </p>
        </div>
      </section>

      <section className="py-12">
        <div className="max-w-xl mx-auto px-4 sm:px-6 lg:px-8">
          <iframe
            id="kofiframe"
            src={KOFI_EMBED_URL}
            className="block w-full border-0 bg-white"
            height={712}
            title="Support Local Vocal on Ko-fi"
          />
        </div>
      </section>

      <Footer />
    </div>
  );
}
