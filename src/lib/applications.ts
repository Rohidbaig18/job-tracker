import { addDays, daysBetween } from "./dates";
import type { Application, Day, Draft, Stage, StageEvent } from "./types";

/** After this many days without news, the app suggests a follow-up. */
export const QUIET_AFTER = 10;
export const FOLLOW_UP_GAP = 7;

export type Action =
  | { type: "add"; id: string; draft: Draft }
  | { type: "edit"; id: string; draft: Draft }
  | { type: "move"; id: string; stage: Stage; on: Day }
  | { type: "followedUp"; id: string; on: Day }
  | { type: "remove"; id: string }
  | { type: "restore"; application: Application; index: number };

export function lastEvent(application: Application): StageEvent {
  return application.history[application.history.length - 1];
}

export function stageOf(application: Application): Stage {
  return lastEvent(application).stage;
}

export function isOpen(application: Application): boolean {
  const stage = stageOf(application);
  return stage === "applied" || stage === "interview";
}

export function quietDays(application: Application, today: Day): number {
  return Math.max(0, daysBetween(lastEvent(application).on, today));
}

/** A follow-up is due on its chosen date, or after a long silence if no date was chosen. */
export function isDue(application: Application, today: Day): boolean {
  if (!isOpen(application)) return false;
  if (application.followUpOn) return application.followUpOn <= today;
  return quietDays(application, today) >= QUIET_AFTER;
}

function withDraft(application: Application, draft: Draft): Application {
  const { appliedOn, ...fields } = draft;
  const [first, ...rest] = application.history;
  return { ...application, ...fields, history: [{ ...first, on: appliedOn }, ...rest] };
}

/** Takes the current list and one action, and returns a new list. It never changes the old one. */
export function reduce(list: Application[], action: Action): Application[] {
  const update = (id: string, change: (application: Application) => Application) =>
    list.map((application) => (application.id === id ? change(application) : application));

  switch (action.type) {
    case "add": {
      const { appliedOn, ...fields } = action.draft;
      return [
        { ...fields, id: action.id, history: [{ stage: "applied", on: appliedOn }] },
        ...list,
      ];
    }
    case "edit":
      return update(action.id, (application) => withDraft(application, action.draft));
    case "move":
      return update(action.id, (application) =>
        stageOf(application) === action.stage
          ? application
          : {
              ...application,
              history: [...application.history, { stage: action.stage, on: action.on }],
              followUpOn: null,
            },
      );
    case "followedUp":
      return update(action.id, (application) => ({
        ...application,
        followUpOn: addDays(action.on, FOLLOW_UP_GAP),
      }));
    case "remove":
      return list.filter((application) => application.id !== action.id);
    case "restore":
      return [
        ...list.slice(0, action.index),
        action.application,
        ...list.slice(action.index),
      ];
  }
}

export type Filter = { stage: Stage | "all"; query: string };

/** Open applications come first, and the quietest of those are on top. */
export function visible(list: Application[], filter: Filter, today: Day): Application[] {
  const query = filter.query.trim().toLowerCase();
  return list
    .filter((application) => filter.stage === "all" || stageOf(application) === filter.stage)
    .filter((application) =>
      `${application.company} ${application.role}`.toLowerCase().includes(query),
    )
    .sort(
      (a, b) =>
        Number(isOpen(b)) - Number(isOpen(a)) || quietDays(b, today) - quietDays(a, today),
    );
}
