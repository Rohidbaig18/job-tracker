import { addDays, daysBetween } from "./dates";
import { stageOf } from "./applications";
import type { Application, Day } from "./types";

export type Week = { start: Day; count: number };

export type Stats = {
  sent: number;
  replied: number;
  interviews: number;
  offers: number;
  /** The middle number of days until a first reply, or null with no replies yet. */
  typicalWait: number | null;
  weeks: Week[];
};

function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

export function getStats(list: Application[], today: Day, weekCount = 8): Stats {
  const waits = list.flatMap(({ history: [first, reply] }) =>
    reply ? [daysBetween(first.on, reply.on)] : [],
  );
  const reached = (stage: "interview" | "offer") =>
    list.filter(({ history }) => history.some((event) => event.stage === stage)).length;

  const weeks = Array.from({ length: weekCount }, (_, index): Week => {
    const start = addDays(today, -7 * (weekCount - index) + 1);
    const end = addDays(start, 6);
    const count = list.filter(({ history: [{ on }] }) => on >= start && on <= end).length;
    return { start, count };
  });

  return {
    sent: list.length,
    replied: waits.length,
    interviews: reached("interview"),
    offers: list.filter((application) => stageOf(application) === "offer").length,
    typicalWait: median(waits),
    weeks,
  };
}
