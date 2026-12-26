"use client";

import Link from "next/link";
import { startTransition, useActionState, useState, type FormEvent } from "react";
import { submitSurvey, type SurveyState } from "@/actions/survey";
import { AlertIcon, CheckIcon } from "@/components/icons";
import { ROLES, TOOL_GROUPS, type RoleKey } from "@/lib/tools";

export type SurveyInitial = {
  exists: boolean;
  role: RoleKey | "";
  organisation: string;
  work: string;
  name: string;
  email: string;
  emailOptIn: boolean;
  tools: string[];
};

function FieldError({ id, message }: { id: string; message: string }) {
  return (
    <p id={id} className="mt-1.5 flex items-center gap-1 text-meta font-semibold text-red-ink">
      <AlertIcon className="size-4 shrink-0" />
      {message}
    </p>
  );
}

// A native radio or checkbox inside a label. The whole label is the tap target (48px or 44px).
const focusRing =
  "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-teal";
const choice = `flex min-h-12 cursor-pointer items-center gap-3 rounded-control border border-line bg-surface px-4 text-body font-medium transition-colors hover:bg-panel has-[:checked]:border-teal has-[:checked]:bg-teal-tint ${focusRing}`;
const chip = `inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-control border border-line bg-surface px-3 text-meta font-medium transition-colors hover:bg-panel has-[:checked]:border-teal has-[:checked]:bg-teal-tint ${focusRing}`;

export function SurveyForm({ initial }: { initial: SurveyInitial }) {
  const [editing, setEditing] = useState(false);
  const [optIn, setOptIn] = useState(initial.emailOptIn);

  const [state, formAction, pending] = useActionState(
    async (previous: SurveyState, formData: FormData) => {
      const result = await submitSurvey(previous, formData);
      if (result.ok) setEditing(false);
      return result;
    },
    { ok: false } as SurveyState,
  );

  const errors = state.errors ?? {};
  const answered = (initial.exists || state.ok) && !editing;

  // Submit by hand so the browser keeps what the person typed when there is an error.
  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => formAction(formData));
  }

  if (answered) {
    return (
      <div className="card flex flex-col gap-4" role="status">
        <div className="flex items-center gap-2">
          <CheckIcon className="size-6 text-teal" />
          <h2 className="font-display text-lead font-bold">Thanks, your answers are in.</h2>
        </div>
        <p className="text-body text-ink-2">
          I use them to decide what to explain and what to skip. You can look at the room now.
        </p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link href="/results" className="btn btn-primary">
            See the live results
          </Link>
          <Link href="/" className="btn btn-secondary">
            Back to the board
          </Link>
          <button type="button" className="btn btn-secondary" onClick={() => setEditing(true)}>
            Change my answers
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-8">
      <section className="card flex flex-col gap-6" aria-labelledby="who-title">
        <h2 id="who-title" className="font-display text-lead font-bold">
          About you
        </h2>

        <fieldset>
          <legend className="label">You are</legend>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {ROLES.map((role) => (
              <label key={role.key} className={choice}>
                <input
                  type="radio"
                  name="role"
                  value={role.key}
                  defaultChecked={initial.role === role.key}
                  className="size-4 accent-teal"
                  aria-describedby={errors.role ? "role-error" : undefined}
                />
                <span>{role.label}</span>
              </label>
            ))}
          </div>
          {errors.role ? <FieldError id="role-error" message={errors.role} /> : null}
        </fieldset>

        <div>
          <label htmlFor="organisation" className="label">
            College or company <span className="font-normal text-ink-2">(optional)</span>
          </label>
          <input
            id="organisation"
            name="organisation"
            type="text"
            maxLength={80}
            defaultValue={initial.organisation}
            className="field"
            autoComplete="organization"
          />
        </div>

        <div>
          <label htmlFor="work" className="label">
            Your work or course <span className="font-normal text-ink-2">(optional)</span>
          </label>
          <input
            id="work"
            name="work"
            type="text"
            maxLength={80}
            defaultValue={initial.work}
            className="field"
            placeholder="For example: 5th semester CSE"
          />
        </div>
      </section>

      <section className="card flex flex-col gap-6" aria-labelledby="tools-title">
        <div>
          <h2 id="tools-title" className="font-display text-lead font-bold">
            Tools you have used
          </h2>
          <p className="mt-1 text-meta text-ink-2">
            Tick every tool you have already tried. Leave the rest empty.
          </p>
        </div>
        {TOOL_GROUPS.map((group) => (
          <fieldset key={group.id} className="min-w-0">
            <legend className="mb-3 text-body font-semibold">{group.label}</legend>
            <div className="flex flex-wrap gap-2">
              {group.tools.map((tool) => (
                <label key={tool.id} className={chip}>
                  <input
                    type="checkbox"
                    name="tools"
                    value={tool.id}
                    defaultChecked={initial.tools.includes(tool.id)}
                    className="size-4 accent-teal"
                  />
                  <span>{tool.label}</span>
                </label>
              ))}
            </div>
          </fieldset>
        ))}
      </section>

      <section className="card flex flex-col gap-6" aria-labelledby="touch-title">
        <h2 id="touch-title" className="font-display text-lead font-bold">
          Stay in touch <span className="text-body font-normal text-ink-2">(optional)</span>
        </h2>

        <div>
          <label htmlFor="name" className="label">
            Your name
          </label>
          <input
            id="name"
            name="name"
            type="text"
            maxLength={60}
            defaultValue={initial.name}
            className="field"
            autoComplete="name"
          />
        </div>

        <div className="flex flex-col gap-4">
          <label className={choice}>
            <input
              type="checkbox"
              name="emailOptIn"
              checked={optIn}
              onChange={(event) => setOptIn(event.target.checked)}
              className="size-4 shrink-0 accent-teal"
            />
            <span>Email me the slides, repo and checklists after the session</span>
          </label>
          {optIn ? (
            <div>
              <label htmlFor="email" className="label">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                maxLength={120}
                defaultValue={initial.email}
                className="field"
                autoComplete="email"
                aria-invalid={errors.email ? true : undefined}
                aria-describedby={errors.email ? "email-error" : undefined}
              />
              {errors.email ? <FieldError id="email-error" message={errors.email} /> : null}
            </div>
          ) : null}
        </div>

        <p className="text-meta text-ink-2">
          Only the host can see names and emails. The results page shows totals only. Everything is
          deleted after the event, and sooner if you ask.
        </p>
      </section>

      <div className="flex flex-col gap-3">
        <button type="submit" className="btn btn-primary" disabled={pending}>
          {pending ? "Sending…" : initial.exists ? "Update my answers" : "Send my answers"}
        </button>
        {state.message ? (
          <p role="alert" className="flex items-center gap-1 text-meta font-semibold text-red-ink">
            <AlertIcon className="size-4 shrink-0" />
            {state.message}
          </p>
        ) : null}
      </div>
    </form>
  );
}
