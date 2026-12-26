"use client";

import { useState } from "react";
import { isDue, visible, type Filter } from "@/lib/applications";
import { today as getToday } from "@/lib/dates";
import { clearSample, dispatch } from "@/lib/storage";
import { STAGES, STAGE_LABEL, type Application, type Draft } from "@/lib/types";
import ApplicationForm from "./ApplicationForm";
import ApplicationRow, { TimeScale } from "./ApplicationRow";
import Button from "./Button";
import DueList from "./DueList";
import { useSaved } from "./useSaved";

type Editing = { mode: "closed" } | { mode: "new" } | { mode: "edit"; application: Application };
type Deleted = { application: Application; index: number };

function headline(dueCount: number, total: number): string {
  if (total === 0) return "Add your first application";
  if (dueCount === 0) return "Nothing to follow up today";
  if (dueCount === 1) return "1 application needs a follow-up";
  return `${dueCount} applications need a follow-up`;
}

export default function Tracker() {
  const saved = useSaved();
  const [filter, setFilter] = useState<Filter>({ stage: "all", query: "" });
  const [editing, setEditing] = useState<Editing>({ mode: "closed" });
  const [deleted, setDeleted] = useState<Deleted | null>(null);

  if (!saved) {
    return (
      <div className="bg-sky">
        <p className="mx-auto min-h-72 max-w-5xl px-5 pt-14 text-soft">
          Opening your applications…
        </p>
      </div>
    );
  }

  const { applications, isSample } = saved;
  const today = getToday();
  const due = applications.filter((application) => isDue(application, today));
  const shown = visible(applications, filter, today);

  function handleSubmit(draft: Draft) {
    if (editing.mode === "edit") dispatch({ type: "edit", id: editing.application.id, draft });
    if (editing.mode === "new") dispatch({ type: "add", id: crypto.randomUUID(), draft });
    setEditing({ mode: "closed" });
  }

  function handleDelete(application: Application) {
    setDeleted({ application, index: applications.indexOf(application) });
    dispatch({ type: "remove", id: application.id });
  }

  function handleUndo() {
    if (deleted) dispatch({ type: "restore", ...deleted });
    setDeleted(null);
  }

  return (
    <>
      <section className="bg-sky">
        <div className="mx-auto max-w-5xl px-5 pt-12 pb-10 sm:pt-16">
          <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
            <h1 className="max-w-[16ch] text-4xl leading-[1.05] font-bold tracking-tight text-balance [font-stretch:112%] sm:text-6xl">
              {headline(due.length, applications.length)}
            </h1>
            <Button kind="main" onClick={() => setEditing({ mode: "new" })}>
              Add application
            </Button>
          </div>
          <DueList applications={due} today={today} />
          {isSample && (
            <p className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2">
              These are example applications from invented companies.
              <button
                type="button"
                className="min-h-11 font-semibold underline underline-offset-4"
                onClick={() => {
                  clearSample();
                  setDeleted(null);
                }}
              >
                Clear them and start your own
              </button>
            </p>
          )}
        </div>
      </section>

      {applications.length > 0 && (
        <section className="mx-auto max-w-5xl px-5 pt-10" aria-label="All applications">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="-mx-2 flex sm:mx-0 sm:gap-1" role="group" aria-label="Filter by stage">
              {(["all", ...STAGES] as const).map((stage) => (
                <button
                  key={stage}
                  type="button"
                  aria-pressed={filter.stage === stage}
                  onClick={() => setFilter({ ...filter, stage })}
                  className="min-h-11 rounded-md px-2 pt-1 hover:bg-sky sm:px-3 aria-pressed:bg-sky aria-pressed:font-semibold"
                >
                  {stage === "all" ? "All" : STAGE_LABEL[stage]}
                </button>
              ))}
            </div>
            <input
              type="search"
              aria-label="Search company or job title"
              placeholder="Search company or job"
              value={filter.query}
              onChange={(event) => setFilter({ ...filter, query: event.target.value })}
              className="min-h-11 w-full rounded-md border border-ink/30 px-3 pt-1 placeholder:text-soft sm:w-64"
            />
          </div>

          {shown.length > 0 ? (
            <>
              <TimeScale applications={shown} today={today} />
              <ul>
                {shown.map((application) => (
                  <ApplicationRow
                    key={application.id}
                    application={application}
                    shown={shown}
                    today={today}
                    onEdit={() => setEditing({ mode: "edit", application })}
                    onDelete={() => handleDelete(application)}
                  />
                ))}
              </ul>
            </>
          ) : (
            <p className="py-14 text-soft">
              No applications match. Try another word or choose All.
            </p>
          )}
        </section>
      )}

      {editing.mode !== "closed" && (
        <ApplicationForm
          application={editing.mode === "edit" ? editing.application : null}
          today={today}
          onSubmit={handleSubmit}
          onClose={() => setEditing({ mode: "closed" })}
        />
      )}

      <div role="status" className="fixed inset-x-0 bottom-5 z-10 flex justify-center px-5">
        {deleted && (
          <p className="flex items-center gap-4 rounded-md bg-ink py-1 pr-2 pl-4 text-white shadow-lg">
            <span className="pt-1">{deleted.application.company} deleted</span>
            <button
              type="button"
              className="min-h-11 px-2 pt-1 font-semibold underline underline-offset-4"
              onClick={handleUndo}
            >
              Undo
            </button>
            <button type="button" className="min-h-11 px-2 pt-1" onClick={() => setDeleted(null)}>
              Close
            </button>
          </p>
        )}
      </div>
    </>
  );
}
