import { FOLLOW_UP_GAP, quietDays } from "@/lib/applications";
import { dispatch } from "@/lib/storage";
import type { Application, Day } from "@/lib/types";
import Button from "./Button";

type Props = { applications: Application[]; today: Day };

export default function DueList({ applications, today }: Props) {
  if (applications.length === 0) return null;
  return (
    <>
      <ul className="mt-8 divide-y divide-ink/15 border-y border-ink/15">
        {applications.map((application) => {
          const days = quietDays(application, today);
          return (
            <li
              key={application.id}
              className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-3"
            >
              <p>
                <span className="font-semibold">{application.company}</span>, {application.role}
                <span className="block text-soft">
                  {days === 0 ? "Updated today" : `No news for ${days} ${days === 1 ? "day" : "days"}`}
                </span>
              </p>
              <Button
                aria-label={`I followed up with ${application.company}`}
                onClick={() => dispatch({ type: "followedUp", id: application.id, on: today })}
              >
                I followed up
              </Button>
            </li>
          );
        })}
      </ul>
      <p className="mt-3 text-base text-soft">
        After you follow up, you get a new reminder in {FOLLOW_UP_GAP} days.
      </p>
    </>
  );
}
