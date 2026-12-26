import { useEffect, useRef, useState, type FormEvent } from "react";
import type { Application, Day, Draft } from "@/lib/types";
import { readDraft, type DraftErrors } from "@/lib/validate";
import Button from "./Button";

type FieldProps = {
  name: keyof Draft;
  label: string;
  value: string;
  error?: string;
  type?: "text" | "date" | "url";
  hint?: string;
  max?: Day;
};

function Field({ name, label, value, error, type = "text", hint, max }: FieldProps) {
  const messageId = `${name}-message`;
  const message = error ?? hint;
  return (
    <div>
      <label htmlFor={name} className="font-medium">
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        defaultValue={value}
        max={max}
        aria-invalid={Boolean(error)}
        aria-describedby={message ? messageId : undefined}
        className="mt-1 block min-h-11 w-full rounded-md border border-ink/40 bg-white px-3 pt-1 aria-invalid:border-due"
      />
      {message && (
        <p id={messageId} className={`mt-1 text-base ${error ? "text-due" : "text-soft"}`}>
          {message}
        </p>
      )}
    </div>
  );
}

type Props = {
  application: Application | null;
  today: Day;
  onSubmit: (draft: Draft) => void;
  onClose: () => void;
};

export default function ApplicationForm({ application, today, onSubmit, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const latest = application?.history[1]?.on ?? today;
  const [errors, setErrors] = useState<DraftErrors>({});

  // showModal() keeps the keyboard inside the form and closes it with Escape.
  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const result = readDraft(new FormData(form), latest);
    if (result.ok) {
      onSubmit(result.draft);
      return;
    }
    setErrors(result.errors);
    const [firstError] = Object.keys(result.errors);
    form.querySelector<HTMLInputElement>(`[name="${firstError}"]`)?.focus();
  }

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      aria-labelledby="form-title"
      className="m-auto w-[min(36rem,calc(100vw-2rem))] rounded-xl p-6 text-ink sm:p-8"
    >
      <form noValidate onSubmit={handleSubmit}>
        <h2 id="form-title" className="text-2xl font-bold tracking-tight">
          {application ? "Edit details" : "Add application"}
        </h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Field name="company" label="Company" value={application?.company ?? ""} error={errors.company} />
          <Field name="role" label="Job title" value={application?.role ?? ""} error={errors.role} />
          <Field
            name="appliedOn"
            label="Day you applied"
            type="date"
            max={latest}
            value={application?.history[0].on ?? today}
            error={errors.appliedOn}
          />
          <Field
            name="followUpOn"
            label="Follow up on"
            type="date"
            value={application?.followUpOn ?? ""}
            error={errors.followUpOn}
            hint="Leave empty for a reminder after 10 quiet days."
          />
          <Field name="pay" label="Pay (optional)" value={application?.pay ?? ""} />
          <Field name="link" label="Job link (optional)" type="url" value={application?.link ?? ""} error={errors.link} />
          <div className="sm:col-span-2">
            <label htmlFor="note" className="font-medium">
              Note (optional)
            </label>
            <textarea
              id="note"
              name="note"
              rows={3}
              defaultValue={application?.note ?? ""}
              className="mt-1 block w-full rounded-md border border-ink/40 px-3 py-2"
            />
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <Button onClick={() => dialog.current?.close()}>Cancel</Button>
          <Button kind="main" type="submit">
            {application ? "Save changes" : "Add application"}
          </Button>
        </div>
      </form>
    </dialog>
  );
}
