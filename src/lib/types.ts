export const STAGES = ["applied", "interview", "offer", "closed"] as const;
export type Stage = (typeof STAGES)[number];

export const STAGE_LABEL: Record<Stage, string> = {
  applied: "Applied",
  interview: "Interview",
  offer: "Offer",
  closed: "Closed",
};

/** A calendar day written as YYYY-MM-DD. */
export type Day = string;

export type StageEvent = { stage: Stage; on: Day };

export type Application = {
  id: string;
  company: string;
  role: string;
  link: string;
  pay: string;
  note: string;
  /** Every stage change, oldest first. There is always at least one. */
  history: [StageEvent, ...StageEvent[]];
  followUpOn: Day | null;
};

/** The fields a person types into the form. */
export type Draft = Pick<
  Application,
  "company" | "role" | "link" | "pay" | "note" | "followUpOn"
> & { appliedOn: Day };
