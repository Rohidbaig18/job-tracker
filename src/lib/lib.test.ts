import { describe, expect, it } from "vitest";
import { isDue, quietDays, reduce, stageOf, visible } from "./applications";
import { addDays, daysBetween, isDay } from "./dates";
import { sampleApplications, withoutSample } from "./sample";
import { getStats } from "./stats";
import { isApplication, parseSaved } from "./storage";
import type { Application, Draft } from "./types";
import { readDraft } from "./validate";

const TODAY = "2026-03-10";

const draft: Draft = {
  company: "Acme",
  role: "Developer",
  link: "",
  pay: "",
  note: "",
  appliedOn: "2026-03-01",
  followUpOn: null,
};

const one = (change: Partial<Draft> = {}): Application[] =>
  reduce([], { type: "add", id: "a", draft: { ...draft, ...change } });

const form = (change: Record<string, string> = {}) => {
  const data = new FormData();
  const fields = { company: "Acme", role: "Developer", appliedOn: "2026-03-01", ...change };
  Object.entries(fields).forEach(([key, value]) => data.set(key, value));
  return data;
};

describe("dates", () => {
  it("counts across a month end and a leap day", () => {
    expect(daysBetween("2028-02-28", "2028-03-01")).toBe(2);
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
  });
  it("rejects days that do not exist", () => {
    expect(isDay("2026-02-30")).toBe(false);
    expect(isDay("2026-13-01")).toBe(false);
    expect(isDay("2026-02-28")).toBe(true);
  });
});

describe("changing applications", () => {
  it("records each stage change without touching the old list", () => {
    const before = one();
    const after = reduce(before, { type: "move", id: "a", stage: "interview", on: TODAY });
    expect(stageOf(after[0])).toBe("interview");
    expect(after[0].history).toHaveLength(2);
    expect(before[0].history).toHaveLength(1);
  });
  it("ignores a move to the same stage", () => {
    const list = reduce(one(), { type: "move", id: "a", stage: "applied", on: TODAY });
    expect(list[0].history).toHaveLength(1);
  });
  it("keeps later history when the details are edited", () => {
    const moved = reduce(one(), { type: "move", id: "a", stage: "offer", on: TODAY });
    const edited = reduce(moved, {
      type: "edit",
      id: "a",
      draft: { ...draft, company: "New name", appliedOn: "2026-02-20" },
    });
    expect(edited[0].company).toBe("New name");
    expect(edited[0].history.map((event) => event.on)).toEqual(["2026-02-20", TODAY]);
  });
  it("puts a deleted application back in its old place", () => {
    const list = sampleApplications(TODAY);
    const removed = reduce(list, { type: "remove", id: list[2].id });
    expect(removed).toHaveLength(list.length - 1);
    expect(reduce(removed, { type: "restore", application: list[2], index: 2 })).toEqual(list);
  });
});

describe("follow-ups", () => {
  it("is due after 10 quiet days, not before", () => {
    expect(isDue(one({ appliedOn: "2026-03-01" })[0], TODAY)).toBe(false);
    expect(isDue(one({ appliedOn: "2026-02-28" })[0], TODAY)).toBe(true);
  });
  it("uses the chosen date when there is one", () => {
    const [application] = one({ appliedOn: "2026-01-01", followUpOn: "2026-03-11" });
    expect(isDue(application, TODAY)).toBe(false);
    expect(isDue(application, "2026-03-11")).toBe(true);
  });
  it("waits another week after a follow-up", () => {
    const [application] = reduce(one({ appliedOn: "2026-02-01" }), {
      type: "followedUp",
      id: "a",
      on: TODAY,
    });
    expect(application.followUpOn).toBe("2026-03-17");
    expect(isDue(application, TODAY)).toBe(false);
  });
  it("never asks about closed applications", () => {
    const list = reduce(one({ appliedOn: "2026-01-01" }), {
      type: "move",
      id: "a",
      stage: "closed",
      on: "2026-01-20",
    });
    expect(isDue(list[0], TODAY)).toBe(false);
  });
});

describe("the list", () => {
  it("shows the quietest open application first and closed ones last", () => {
    const list = visible(sampleApplications(TODAY), { stage: "all", query: "" }, TODAY);
    expect(quietDays(list[0], TODAY)).toBe(16);
    expect(stageOf(list[list.length - 1])).not.toBe("applied");
  });
  it("searches company and job title", () => {
    const search = (query: string) =>
      visible(sampleApplications(TODAY), { stage: "all", query }, TODAY).length;
    expect(search("PYTHON")).toBe(1);
    expect(search("kitebridge")).toBe(1);
    expect(search("nothing")).toBe(0);
  });
});

describe("the form", () => {
  it("accepts a complete form", () => {
    expect(readDraft(form(), TODAY)).toEqual({ ok: true, draft });
  });
  it("explains what is missing", () => {
    const result = readDraft(form({ company: "  ", appliedOn: "" }), TODAY);
    expect(result.ok ? [] : Object.keys(result.errors)).toEqual(["company", "appliedOn"]);
  });
  it("rejects future days and unsafe links", () => {
    expect(readDraft(form({ appliedOn: "2026-03-11" }), TODAY).ok).toBe(false);
    expect(readDraft(form({ link: "javascript:alert(1)" }), TODAY).ok).toBe(false);
    expect(readDraft(form({ link: "https://example.com/job" }), TODAY).ok).toBe(true);
  });
  it("rejects a follow-up before the day you applied", () => {
    expect(readDraft(form({ followUpOn: "2026-02-01" }), TODAY).ok).toBe(false);
  });
});

describe("insights", () => {
  it("counts replies and the typical wait", () => {
    const stats = getStats(sampleApplications(TODAY), TODAY);
    expect(stats).toMatchObject({ sent: 6, replied: 3, interviews: 2, offers: 1, typicalWait: 12 });
  });
  it("puts today in the last week and counts every recent application once", () => {
    const { weeks } = getStats(sampleApplications(TODAY), TODAY);
    expect(addDays(weeks[7].start, 6)).toBe(TODAY);
    expect(weeks.reduce((sum, week) => sum + week.count, 0)).toBe(6);
  });
  it("has no typical wait before the first reply", () => {
    expect(getStats(one(), TODAY).typicalWait).toBeNull();
  });
});

describe("saved data", () => {
  it("clears the examples but keeps what the visitor added", () => {
    const list = [...one(), ...sampleApplications(TODAY)];
    expect(withoutSample(list).map((application) => application.id)).toEqual(["a"]);
  });
  it("reads back what it saved", () => {
    const applications = sampleApplications(TODAY);
    expect(parseSaved(JSON.stringify({ isSample: false, applications }))).toEqual({
      isSample: false,
      applications,
    });
  });
  it("survives broken data", () => {
    expect(parseSaved("{oops")).toBeNull();
    expect(parseSaved('{"applications":5}')).toBeNull();
    expect(parseSaved('{"applications":[{"id":1}]}')?.applications).toEqual([]);
    expect(isApplication({ ...one()[0], history: [] })).toBe(false);
  });
});
