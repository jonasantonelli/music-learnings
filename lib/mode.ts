"use client";

import { useCallback, useSyncExternalStore } from "react";
import {
  CHOSEN_ATTR,
  MODE_ATTR,
  MODE_BANNER_KEY,
  MODE_STORAGE_KEY,
  type Mode,
} from "./mode-script";

export { MODES, type Mode } from "./mode-script";

const EVENT = "ml:mode-changed";

function readMode(): Mode {
  const raw = document.documentElement.getAttribute(MODE_ATTR);
  return raw === "1" || raw === "2" ? (Number(raw) as Mode) : 3;
}

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  return () => window.removeEventListener(EVENT, cb);
}

function markChosen() {
  document.documentElement.setAttribute(CHOSEN_ATTR, "");
}

/** The current Modo (3 on the server and until the reader picks one) and its setter. */
export function useMode(): [Mode, (mode: Mode) => void] {
  const mode = useSyncExternalStore(subscribe, readMode, () => 3 as Mode);

  const setMode = useCallback((next: Mode) => {
    try {
      localStorage.setItem(MODE_STORAGE_KEY, String(next));
    } catch {
      // Storage blocked: the Modo still applies to this page view.
    }
    // Avançado hides nothing, which is also what having no attribute means.
    if (next === 3) document.documentElement.removeAttribute(MODE_ATTR);
    else document.documentElement.setAttribute(MODE_ATTR, String(next));
    markChosen();
    window.dispatchEvent(new Event(EVENT));
  }, []);

  return [mode, setMode];
}

/** Hides the first-visit banner for good without picking a Modo. */
export function dismissModeBanner() {
  try {
    localStorage.setItem(MODE_BANNER_KEY, "1");
  } catch {
    // ignore
  }
  markChosen();
  window.dispatchEvent(new Event(EVENT));
}
