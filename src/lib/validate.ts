import { formatDay, isDay } from "./dates";
import type { Day, Draft } from "./types";

export type DraftErrors = Partial<Record<keyof Draft, string>>;
export type DraftResult = { ok: true; draft: Draft } | { ok: false; errors: DraftErrors };

/** Only web links are allowed. This also blocks unsafe "javascript:" links. */
export function isWebLink(value: string): boolean {
  try {
    return ["http:", "https:"].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}

/** `latest` is the last day allowed as the applied date: today, or the day of the first reply. */
export function readDraft(form: FormData, latest: Day): DraftResult {
  const text = (name: keyof Draft) => String(form.get(name) ?? "").trim();
  const draft: Draft = {
    company: text("company"),
    role: text("role"),
    link: text("link"),
    pay: text("pay"),
    note: text("note"),
    appliedOn: text("appliedOn"),
    followUpOn: text("followUpOn") || null,
  };

  const errors: DraftErrors = {};
  if (!draft.company) errors.company = "Enter the company name.";
  if (!draft.role) errors.role = "Enter the job title.";
  if (draft.link && !isWebLink(draft.link))
    errors.link = "Enter a full link that starts with https://";
  if (!isDay(draft.appliedOn)) errors.appliedOn = "Choose the day you applied.";
  else if (draft.appliedOn > latest)
    errors.appliedOn = `Choose ${formatDay(latest)} or an earlier day.`;
  if (draft.followUpOn && !isDay(draft.followUpOn))
    errors.followUpOn = "Choose a real date, or leave it empty.";
  else if (draft.followUpOn && !errors.appliedOn && draft.followUpOn < draft.appliedOn)
    errors.followUpOn = "This is before the day you applied.";

  return Object.keys(errors).length > 0 ? { ok: false, errors } : { ok: true, draft };
}
