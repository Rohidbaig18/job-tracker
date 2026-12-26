import { addDays } from "./dates";
import type { Application, Day, StageEvent } from "./types";

const PREFIX = "sample-";

/** Invented companies, so a new visitor sees how the tracker looks when it is in use. */
export function sampleApplications(today: Day): Application[] {
  const ago = (days: number) => addDays(today, -days);
  const make = (
    id: string,
    company: string,
    role: string,
    pay: string,
    history: [StageEvent, ...StageEvent[]],
    note = "",
    followUpOn: Day | null = null,
  ): Application => ({ id: PREFIX + id, company, role, pay, link: "", note, history, followUpOn });

  return [
    make("1", "Neem Tree Software", "Junior React Developer", "₹6 LPA", [
      { stage: "applied", on: ago(16) },
    ], "Applied through their careers page."),
    make("2", "Paperboat Labs", "Frontend Developer", "₹8 LPA", [
      { stage: "applied", on: ago(21) },
      { stage: "interview", on: ago(4) },
    ], "First call went well. Second round is a small React task.", ago(0)),
    make("3", "Tidewater Systems", "Associate Software Engineer", "₹5.5 LPA", [
      { stage: "applied", on: ago(6) },
    ]),
    make("4", "Kitebridge", "Python Developer", "₹7 LPA", [
      { stage: "applied", on: ago(28) },
      { stage: "interview", on: ago(18) },
      { stage: "offer", on: ago(3) },
    ], "Reply to the offer this week."),
    make("5", "Marigold Health", "Web Developer", "₹4.5 LPA", [
      { stage: "applied", on: ago(25) },
      { stage: "closed", on: ago(13) },
    ], "They chose someone with more experience."),
    make("6", "Blue Anchor Tech", "Full Stack Trainee", "₹4 LPA", [
      { stage: "applied", on: ago(2) },
    ]),
  ];
}

/** Keeps everything the visitor added and drops only the examples. */
export function withoutSample(list: Application[]): Application[] {
  return list.filter((application) => !application.id.startsWith(PREFIX));
}
