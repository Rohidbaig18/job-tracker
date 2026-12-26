import type { Day } from "./types";

const DAY_MS = 86_400_000;

export function toDay(date: Date): Day {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function today(): Day {
  return toDay(new Date());
}

/** Reading the day as UTC avoids mistakes when clocks change. */
function toTime(day: Day): number {
  return Date.parse(`${day}T00:00:00Z`);
}

/** True only for real calendar days, so 2026-02-30 is rejected. */
export function isDay(value: unknown): value is Day {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const time = toTime(value);
  return !Number.isNaN(time) && new Date(time).toISOString().startsWith(value);
}

export function daysBetween(from: Day, to: Day): number {
  return Math.round((toTime(to) - toTime(from)) / DAY_MS);
}

export function addDays(day: Day, count: number): Day {
  return new Date(toTime(day) + count * DAY_MS).toISOString().slice(0, 10);
}

export function formatDay(day: Day): string {
  return new Date(toTime(day)).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
}
