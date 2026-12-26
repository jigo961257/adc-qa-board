"use client";

import { useFormStatus } from "react-dom";
import { upvote } from "@/actions/votes";
import { ArrowUpIcon } from "@/components/icons";

function VoteSubmit({ votes, voted }: { votes: number; voted: boolean }) {
  const { pending } = useFormStatus();
  const state = voted
    ? "border-teal bg-teal text-on-teal"
    : "border-line bg-surface text-ink hover:border-teal hover:bg-teal-tint";

  return (
    <button
      type="submit"
      disabled={voted || pending}
      aria-pressed={voted}
      aria-label={
        voted
          ? `You upvoted this question. ${votes} ${votes === 1 ? "vote" : "votes"}.`
          : `Upvote this question. ${votes} ${votes === 1 ? "vote" : "votes"} so far.`
      }
      className={`flex min-h-14 min-w-14 flex-col items-center justify-center gap-0.5 rounded-control border px-2 py-2 text-meta font-bold transition duration-150 enabled:active:scale-95 disabled:cursor-default ${state} ${pending ? "opacity-60" : ""}`}
    >
      <ArrowUpIcon className="size-5" />
      <span>{votes}</span>
    </button>
  );
}

export function VoteButton({
  questionId,
  votes,
  voted,
}: {
  questionId: string;
  votes: number;
  voted: boolean;
}) {
  return (
    <form
      action={async () => {
        await upvote(questionId);
      }}
    >
      <VoteSubmit votes={votes} voted={voted} />
    </form>
  );
}
