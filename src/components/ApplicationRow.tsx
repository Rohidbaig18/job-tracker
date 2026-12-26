import { useState } from "react";
import { isDue, isOpen, quietDays, stageOf } from "@/lib/applications";
import { addDays, daysBetween, formatDay } from "@/lib/dates";
import { dispatch } from "@/lib/storage";
import { STAGES, STAGE_LABEL, type Application, type Day, type Stage } from "@/lib/types";
import { isWebLink } from "@/lib/validate";
import Button from "./Button";

const BAR: Record<Stage, string> = {
  applied: "bg-applied",
  interview: "bg-interview",
  offer: "bg-offer",
  closed: "bg-closed",
};

const TEXT: Record<Stage, string> = {
  applied: "text-applied",
  interview: "text-interview",
  offer: "text-offer",
  closed: "text-soft",
};

const GRID = "sm:grid sm:grid-cols-[minmax(0,15rem)_minmax(0,1fr)_7.5rem] sm:gap-6";

/** All lines share one scale: from the oldest application (14 to 60 days back) to today. */
function scaleStart(applications: Application[], today: Day): Day {
  const oldest = applications.map(({ history: [first] }) => first.on).sort()[0] ?? today;
  const days = Math.min(60, Math.max(14, daysBetween(oldest, today)));
  return addDays(today, -days);
}

function position(day: Day, start: Day, today: Day): number {
  const share = daysBetween(start, day) / daysBetween(start, today);
  return Math.min(1, Math.max(0, share)) * 100;
}

export function TimeScale({ applications, today }: { applications: Application[]; today: Day }) {
  const start = scaleStart(applications, today);
  const middle = addDays(start, Math.round(daysBetween(start, today) / 2));
  return (
    <div className={`mt-6 border-b border-line pb-2 text-base text-soft ${GRID}`}>
      <p className="flex justify-between sm:col-start-2" aria-hidden="true">
        <span>{formatDay(start)}</span>
        <span>{formatDay(middle)}</span>
        <span>Today</span>
      </p>
    </div>
  );
}

function Track({ application, start, today }: { application: Application; start: Day; today: Day }) {
  const { history } = application;
  const open = isOpen(application);
  return (
    <div className="relative h-6" aria-hidden="true">
      <div className="absolute inset-x-0 top-1/2 h-px bg-line" />
      {history.map((event, index) => {
        const next = history[index + 1];
        if (!next && !open) return null;
        const left = position(event.on, start, today);
        const right = position(next?.on ?? today, start, today);
        // The last part has no news yet, so it is drawn as a lighter, waiting line.
        const waiting = next ? "" : isDue(application, today) ? "opacity-100" : "opacity-35";
        return (
          <div
            key={`line-${index}`}
            className={`absolute top-1/2 h-2 -translate-y-1/2 rounded-full ${
              !next && isDue(application, today) ? "bg-duebg ring-1 ring-ink/25" : BAR[event.stage]
            } ${waiting}`}
            style={{ left: `${left}%`, width: `${right - left}%` }}
          />
        );
      })}
      {history.map((event, index) => (
        <div
          key={`dot-${index}`}
          className={`absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white ${BAR[event.stage]}`}
          style={{ left: `${position(event.on, start, today)}%` }}
        />
      ))}
    </div>
  );
}

function statusText(application: Application, today: Day): string {
  if (!isOpen(application)) return formatDay(application.history[application.history.length - 1].on);
  const days = quietDays(application, today);
  if (days === 0) return "Updated today";
  return `Quiet ${days} ${days === 1 ? "day" : "days"}`;
}

type Props = {
  application: Application;
  shown: Application[];
  today: Day;
  onEdit: () => void;
  onDelete: () => void;
};

export default function ApplicationRow({ application, shown, today, onEdit, onDelete }: Props) {
  const [expanded, setExpanded] = useState(false);
  const { id, company, role, pay, link, note, history, followUpOn } = application;
  const stage = stageOf(application);
  const detailsId = `details-${id}`;

  return (
    <li className="border-b border-line">
      <button
        type="button"
        aria-expanded={expanded}
        aria-controls={detailsId}
        onClick={() => setExpanded(!expanded)}
        className={`block w-full py-4 text-left hover:bg-sky/50 sm:items-center ${GRID}`}
      >
        <span className="block min-w-0">
          <span className="block truncate font-semibold">{company}</span>
          <span className="block truncate text-soft">{role}</span>
        </span>
        <span className="my-2 block px-2 sm:my-0">
          <Track application={application} start={scaleStart(shown, today)} today={today} />
        </span>
        <span className="flex justify-between gap-3 sm:block">
          <span className={`font-semibold sm:block ${TEXT[stage]}`}>{STAGE_LABEL[stage]}</span>
          <span
            className={`sm:block ${isDue(application, today) ? "font-semibold text-due" : "text-soft"}`}
          >
            {statusText(application, today)}
          </span>
        </span>
      </button>

      <div id={detailsId} hidden={!expanded} className="pb-6">
        <div className="grid gap-6 sm:grid-cols-[minmax(0,15rem)_minmax(0,1fr)]">
          <ol className="space-y-1">
            {history.map((event, index) => (
              <li key={index} className="flex gap-3">
                <span className="w-16 shrink-0 text-soft">{formatDay(event.on)}</span>
                {STAGE_LABEL[event.stage]}
              </li>
            ))}
          </ol>
          <div className="min-w-0 space-y-4">
            <div className="space-y-1 wrap-anywhere">
              {pay && <p>Pay: {pay}</p>}
              {note && <p className="whitespace-pre-line">{note}</p>}
              {followUpOn && isOpen(application) && <p>Next follow-up: {formatDay(followUpOn)}</p>}
              {isWebLink(link) && (
                <a
                  href={link}
                  target="_blank"
                  rel="noreferrer"
                  className="font-medium text-applied underline underline-offset-4"
                >
                  Open the job post
                </a>
              )}
              {!pay && !note && !link && <p className="text-soft">No extra details yet.</p>}
            </div>
            <div className="flex flex-wrap gap-2">
              {STAGES.filter((option) => option !== stage).map((option) => (
                <Button
                  key={option}
                  onClick={() => dispatch({ type: "move", id, stage: option, on: today })}
                >
                  Move to {STAGE_LABEL[option].toLowerCase()}
                </Button>
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              <Button onClick={onEdit}>Edit details</Button>
              <Button kind="danger" onClick={onDelete}>
                Delete
              </Button>
            </div>
          </div>
        </div>
      </div>
    </li>
  );
}
