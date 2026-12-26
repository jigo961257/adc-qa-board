import { AutoRefresh } from "@/components/AutoRefresh";
import { MessageIcon } from "@/components/icons";
import { listQuestions } from "@/lib/queries";

/** Projector view: the top open questions in large type. Read only. */
export async function ScreenBoard() {
  const all = await listQuestions(null);
  const open = all.filter((question) => !question.answered);
  const top = open.slice(0, 6);

  return (
    <div className="flex flex-col gap-8">
      <p className="text-lead text-ink-2">
        {open.length} open · {all.length - open.length} answered
      </p>

      {top.length === 0 ? (
        <div className="card flex flex-col items-center gap-2 py-16 text-center">
          <MessageIcon className="size-10 text-teal" />
          <p className="font-display text-title font-bold">No open questions</p>
        </div>
      ) : (
        <ol className="flex flex-col gap-4">
          {top.map((question) => (
            <li
              key={question.id}
              className="flex items-center gap-6 rounded-card border border-line bg-surface p-6"
            >
              <div className="flex min-w-20 flex-col items-center">
                <span className="font-display text-display font-bold">{question.votes}</span>
                <span className="text-meta text-ink-2">{question.votes === 1 ? "vote" : "votes"}</span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-title font-semibold [overflow-wrap:anywhere]">{question.text}</p>
                <p className="mt-1 text-lead text-ink-2">{question.nickname}</p>
              </div>
            </li>
          ))}
        </ol>
      )}

      <AutoRefresh seconds={3} />
    </div>
  );
}
