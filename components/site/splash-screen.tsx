"use client";

import { useEffect } from "react";

// Runs before first paint. Shows the splash once per browser session, only when
// the visit starts on the home page, and never for reduced-motion visitors.
const DECIDE = `try{if(location.pathname==="/"&&!sessionStorage.getItem("splash-seen")&&!matchMedia("(prefers-reduced-motion: reduce)").matches){document.documentElement.setAttribute("data-splash","")}sessionStorage.setItem("splash-seen","1")}catch(e){}`;

const FINISHED_AFTER_MS = 2600;

function endSplash() {
  document.documentElement.removeAttribute("data-splash");
}

export function SplashScreen() {
  useEffect(() => {
    if (!document.documentElement.hasAttribute("data-splash")) return;

    const timer = window.setTimeout(endSplash, FINISHED_AFTER_MS);
    window.addEventListener("keydown", endSplash, { once: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", endSplash);
    };
  }, []);

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: DECIDE }} />
      <div
        aria-hidden
        onClick={endSplash}
        className="splash fixed inset-0 z-[100] place-items-center bg-foreground text-white"
      >
        <div className="flex flex-col items-center px-6">
          <div className="splash-shark h-36 w-36 sm:h-48 sm:w-48" />
          <p className="mt-6 overflow-hidden pb-[0.15em] font-display text-display-lg font-medium">
            <span className="word-rise inline-block" style={{ animationDelay: "0.45s" }}>
              Heapify
            </span>
          </p>
          <span className="splash-line mt-3 h-0.5 w-40 bg-primary sm:w-56" />
          <p className="rise-in mt-5 text-base text-white/75" style={{ animationDelay: "0.75s" }}>
            For builders, not spectators
          </p>
        </div>
      </div>
    </>
  );
}
