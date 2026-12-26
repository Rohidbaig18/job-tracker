"use client";

import { formatDay, today as getToday } from "@/lib/dates";
import { getStats } from "@/lib/stats";
import { useSaved } from "./useSaved";

export default function Insights() {
  const saved = useSaved();
  if (!saved) return <p className="mx-auto max-w-5xl px-5 pt-14 text-soft">Counting…</p>;

  const stats = getStats(saved.applications, getToday());
  const steps = [
    { label: "Sent", count: stats.sent },
    { label: "Got a reply", count: stats.replied },
    { label: "Reached interview", count: stats.interviews },
    { label: "Have an offer", count: stats.offers },
  ];
  const busiest = Math.max(1, ...stats.weeks.map((week) => week.count));

  return (
    <>
      <section className="bg-sky">
        <div className="mx-auto max-w-5xl px-5 pt-12 pb-10 sm:pt-16">
          <h1 className="max-w-[20ch] text-4xl leading-[1.05] font-bold tracking-tight text-balance [font-stretch:112%] sm:text-6xl">
            {stats.typicalWait === null
              ? "No replies yet"
              : `A first reply takes about ${stats.typicalWait} days`}
          </h1>
          <p className="mt-5 max-w-[60ch]">
            {stats.typicalWait === null
              ? "Once a company replies and you move that application, your usual waiting time shows here."
              : "This is the middle value of the applications that got a reply. A “no” counts as a reply too."}
          </p>
          {saved.isSample && <p className="mt-2 text-soft">Based on the example applications.</p>}
        </div>
      </section>

      <div className="mx-auto grid max-w-5xl gap-12 px-5 pt-12 sm:grid-cols-2">
        <section>
          <h2 className="text-2xl font-bold tracking-tight">How far they got</h2>
          <dl className="mt-5 space-y-4">
            {steps.map(({ label, count }) => (
              <div key={label}>
                <div className="flex justify-between">
                  <dt>{label}</dt>
                  <dd className="font-semibold tabular-nums">{count}</dd>
                </div>
                <div className="mt-1 h-2 rounded-full bg-sky">
                  <div
                    className="h-2 rounded-full bg-applied"
                    style={{ width: `${(count / Math.max(1, stats.sent)) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </dl>
        </section>

        <section>
          <h2 className="text-2xl font-bold tracking-tight">Applications sent each week</h2>
          <ol className="mt-5 flex h-52 items-end gap-2">
            {stats.weeks.map(({ start, count }) => (
              <li key={start} className="flex h-full flex-1 flex-col justify-end text-center">
                <span className="tabular-nums">
                  {count}
                  <span className="sr-only"> sent in the week from {formatDay(start)}</span>
                </span>
                <div
                  aria-hidden="true"
                  className="rounded-t bg-applied"
                  style={{ height: `${(count / busiest) * 75}%`, minHeight: 2 }}
                />
              </li>
            ))}
          </ol>
          <p className="mt-2 flex justify-between text-base text-soft" aria-hidden="true">
            <span>Week of {formatDay(stats.weeks[0].start)}</span>
            <span>This week</span>
          </p>
        </section>
      </div>
    </>
  );
}
