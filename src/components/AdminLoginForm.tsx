"use client";

import { useActionState } from "react";
import { login, type LoginState } from "@/actions/admin";
import { AlertIcon } from "@/components/icons";

export function AdminLoginForm() {
  const [state, formAction, pending] = useActionState(login, { ok: false } as LoginState);

  return (
    <form action={formAction} className="card flex max-w-md flex-col gap-6">
      <div>
        <label htmlFor="password" className="label">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className="field"
        />
      </div>
      {state.message ? (
        <p role="alert" className="flex items-center gap-1 text-meta font-semibold text-red-ink">
          <AlertIcon className="size-4 shrink-0" />
          {state.message}
        </p>
      ) : null}
      <button type="submit" className="btn btn-primary" disabled={pending}>
        {pending ? "Checking…" : "Log in"}
      </button>
    </form>
  );
}
