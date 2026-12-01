import type { Level } from "./schema";

/**
 * The Modo: the Nível the reader picked for themselves. Content above it is
 * hidden by CSS from `data-user-level` on <html> (ADR 0001), so pages stay
 * static. No choice means Avançado — nothing is hidden.
 *
 * Shared by the server layout (the init script) and the client hook; keep it
 * free of "use client" so the layout gets the plain string.
 */
export type Mode = Level;
export const MODES: Mode[] = [1, 2, 3];

export const MODE_STORAGE_KEY = "ml:mode";
/** Set once the reader picked a Modo or dismissed the first-visit banner. */
export const MODE_BANNER_KEY = "ml:mode-banner-dismissed";
export const MODE_ATTR = "data-user-level";
export const CHOSEN_ATTR = "data-mode-chosen";

/**
 * Runs in <head> before first paint (next/script beforeInteractive): applies
 * the stored Modo and hides the banner for returning readers, with no flash.
 */
export const MODE_INIT_SCRIPT = `(function(){try{var d=document.documentElement,s=localStorage,m=s.getItem("${MODE_STORAGE_KEY}");if(m==="1"||m==="2")d.setAttribute("${MODE_ATTR}",m);if(m||s.getItem("${MODE_BANNER_KEY}"))d.setAttribute("${CHOSEN_ATTR}","")}catch(e){}})();`;
