import { isDay, today } from "./dates";
import { reduce, type Action } from "./applications";
import { sampleApplications, withoutSample } from "./sample";
import { STAGES, type Application, type Stage, type StageEvent } from "./types";

const KEY = "job-tracker:v1";

/** `isSample` stays true until the visitor clears the example applications. */
export type Saved = { isSample: boolean; applications: Application[] };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isStageEvent(value: unknown): value is StageEvent {
  return isRecord(value) && STAGES.includes(value.stage as Stage) && isDay(value.on);
}

export function isApplication(value: unknown): value is Application {
  return (
    isRecord(value) &&
    ["id", "company", "role", "link", "pay", "note"].every(
      (key) => typeof value[key] === "string",
    ) &&
    Array.isArray(value.history) &&
    value.history.length > 0 &&
    value.history.every(isStageEvent) &&
    (value.followUpOn === null || isDay(value.followUpOn))
  );
}

/** Saved text could be old or broken, so it is checked before the app trusts it. */
export function parseSaved(text: string | null): Saved | null {
  if (!text) return null;
  try {
    const value: unknown = JSON.parse(text);
    if (!isRecord(value) || !Array.isArray(value.applications)) return null;
    return {
      isSample: value.isSample === true,
      applications: value.applications.filter(isApplication),
    };
  } catch {
    return null;
  }
}

let current: Saved | null = null;
const listeners = new Set<() => void>();

function readFromBrowser(): Saved {
  let text: string | null = null;
  try {
    text = localStorage.getItem(KEY);
  } catch {
    // Storage can be switched off. The app still works until the tab closes.
  }
  return parseSaved(text) ?? { isSample: true, applications: sampleApplications(today()) };
}

export function getSaved(): Saved {
  current ??= readFromBrowser();
  return current;
}

function save(next: Saved) {
  current = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Same as above: keep the change in memory.
  }
  listeners.forEach((listener) => listener());
}

export function dispatch(action: Action) {
  const saved = getSaved();
  save({ ...saved, applications: reduce(saved.applications, action) });
}

export function clearSample() {
  save({ isSample: false, applications: withoutSample(getSaved().applications) });
}

export function subscribe(listener: () => void): () => void {
  // The browser sends this event when another tab saves a change.
  const onOtherTab = (event: StorageEvent) => {
    if (event.key !== KEY && event.key !== null) return;
    current = null;
    listener();
  };
  listeners.add(listener);
  window.addEventListener("storage", onOtherTab);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onOtherTab);
  };
}
