"use client";

import { useActionState, useState } from "react";
import { postQuestion, type PostState } from "@/actions/questions";
import { AlertIcon, CheckIcon } from "@/components/icons";
import { NICKNAME_MAX, QUESTION_MAX } from "@/lib/limits";

function FieldError({ id, message }: { id: string; message: string }) {
  return (
    <p id={id} className="mt-1.5 flex items-center gap-1 text-meta font-semibold text-red-ink">
      <AlertIcon className="size-4 shrink-0" />
      {message}
    </p>
  );
}

export function QuestionForm({ initialNickname }: { initialNickname: string }) {
  const [text, setText] = useState("");
  const [nickname, setNickname] = useState(initialNickname);

  const [state, formAction, pending] = useActionState(
    async (previous: PostState, formData: FormData) => {
      // Clear the box as soon as the question is sent, so the next one can be typed straight
      // away. If the post fails, put the text back (unless something new was typed meanwhile).
      const submitted = String(formData.get("text") ?? "");
      setText("");
      const result = await postQuestion(previous, formData);
      if (!result.ok) setText((current) => current || submitted);
      return result;
    },
    { ok: false } as PostState,
  );

  return (
    <form action={formAction} noValidate className="flex flex-col gap-6">
      <div>
        <label htmlFor="text" className="label">
          Your question
        </label>
        <textarea
          id="text"
          name="text"
          rows={3}
          maxLength={QUESTION_MAX}
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="field min-h-24 resize-y"
          placeholder="For example: How do I test code that AI wrote?"
          aria-invalid={state.errors?.text ? true : undefined}
          aria-describedby={state.errors?.text ? "text-error" : "text-hint"}
        />
        <div className="flex items-start justify-between gap-4">
          {state.errors?.text ? (
            <FieldError id="text-error" message={state.errors.text} />
          ) : (
            <p id="text-hint" className="mt-1.5 text-meta text-ink-2">
              One question per post. Be specific.
            </p>
          )}
          <p className="mt-1.5 shrink-0 text-meta text-ink-2">
            {text.length}/{QUESTION_MAX}
          </p>
        </div>
      </div>

      <div>
        <label htmlFor="nickname" className="label">
          Nickname
        </label>
        <input
          id="nickname"
          name="nickname"
          type="text"
          autoComplete="nickname"
          maxLength={NICKNAME_MAX}
          value={nickname}
          onChange={(e) => setNickname(e.target.value)}
          className="field"
          placeholder="Any name you like"
          aria-invalid={state.errors?.nickname ? true : undefined}
          aria-describedby={state.errors?.nickname ? "nickname-error" : undefined}
        />
        {state.errors?.nickname ? (
          <FieldError id="nickname-error" message={state.errors.nickname} />
        ) : null}
      </div>

      <div className="flex flex-col gap-3">
        <button type="submit" className="btn btn-primary" disabled={pending}>
          {pending ? "Posting…" : "Post question"}
        </button>
        <p role="status" className="min-h-5 text-meta text-ink-2">
          {state.ok ? (
            <span className="flex items-center gap-1 font-semibold text-ink">
              <CheckIcon className="size-4 text-teal" />
              Posted. It is on the board.
            </span>
          ) : state.message ? (
            <span className="flex items-center gap-1 font-semibold text-red-ink">
              <AlertIcon className="size-4 shrink-0" />
              {state.message}
            </span>
          ) : null}
        </p>
      </div>
    </form>
  );
}
