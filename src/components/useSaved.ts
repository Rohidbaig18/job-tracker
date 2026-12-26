"use client";

import { useSyncExternalStore } from "react";
import { getSaved, subscribe, type Saved } from "@/lib/storage";

/**
 * Connects React to the data saved in the browser.
 * It gives null while the page is built, because no browser storage exists there.
 */
export function useSaved(): Saved | null {
  return useSyncExternalStore<Saved | null>(subscribe, getSaved, () => null);
}
