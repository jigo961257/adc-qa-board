import { CheckIcon, MessageIcon } from "@/components/icons";
import { VoteButton } from "@/components/VoteButton";
import { formatTime } from "@/lib/format";
import type { QuestionView } from "@/lib/queries";

export function QuestionList({ questions }: { questions: QuestionView[] }) {
  if (questions.length === 0) {
    return (
      <div className="card flex flex-col items-center gap-2 py-12 text-center">
        <MessageIcon className="size-8 text-teal" />
        <p className="font-display text-lead font-bold">No questions yet</p>
        <p className="text-body text-ink-2">Be the first to ask. It shows up here for everyone.</p>
      </div>
    );
  }

  return (
    <ol className="flex flex-col gap-4">
      {questions.map((question, index) => (
        <QuestionCard key={question.id} question={question} index={index} />
      ))}
    </ol>
  );
}

function QuestionCard({ question: q, index }: { question: QuestionView; index: number }) {
  return (
    <li
      className="card flex animate-rise items-start gap-4"
      style={{ animationDelay: `${Math.min(index, 8) * 50}ms` }}
    >
      <VoteButton questionId={q.id} votes={q.votes} voted={q.voted} />
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <p className="text-lead font-medium text-ink [overflow-wrap:anywhere]">{q.text}</p>
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-meta text-ink-2">
          <span className="font-semibold text-ink">{q.nickname}</span>
          <span aria-hidden="true">·</span>
          <time dateTime={q.createdAt.toISOString()}>{formatTime(q.createdAt)}</time>
          {q.answered ? (
            <span className="chip bg-teal-tint text-ink">
              <CheckIcon className="size-4 text-teal" />
              Answered
            </span>
          ) : null}
        </p>
      </div>
    </li>
  );
}
