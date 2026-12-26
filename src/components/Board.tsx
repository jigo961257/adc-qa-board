import Link from "next/link";
import { AutoRefresh } from "@/components/AutoRefresh";
import { ClipboardIcon } from "@/components/icons";
import { QuestionForm } from "@/components/QuestionForm";
import { QuestionList } from "@/components/QuestionList";
import { getDeviceId, getNickname } from "@/lib/device";
import { getMySurvey, listQuestions } from "@/lib/queries";

/** Async server component: reads cookies and the database on every request. */
export async function Board() {
  const [deviceId, nickname] = await Promise.all([getDeviceId(), getNickname()]);
  const [questions, survey] = await Promise.all([listQuestions(deviceId), getMySurvey(deviceId)]);

  return (
    <div className="flex flex-col gap-8">
      {survey ? null : (
        <aside className="flex items-start gap-4 rounded-card border border-line bg-amber-tint p-4">
          <ClipboardIcon className="mt-0.5 size-6 shrink-0 text-amber-ink" />
          <div className="flex flex-1 flex-col gap-3">
            <div>
              <p className="font-semibold text-ink">Help me tune the session</p>
              <p className="text-meta text-ink-2">
                One minute. Your answers decide what I explain and what I skip.
              </p>
            </div>
            <Link href="/survey" className="btn btn-secondary self-start">
              Take the survey
            </Link>
          </div>
        </aside>
      )}

      <section aria-labelledby="ask-title" className="card">
        <h2 id="ask-title" className="mb-4 font-display text-lead font-bold">
          Ask a question
        </h2>
        <QuestionForm initialNickname={nickname} />
      </section>

      <section aria-labelledby="list-title">
        <div className="mb-4 flex items-baseline justify-between gap-4">
          <h2 id="list-title" className="font-display text-lead font-bold">
            Questions
          </h2>
          <p className="text-meta text-ink-2">{questions.length} so far</p>
        </div>
        <QuestionList questions={questions} />
      </section>

      <AutoRefresh seconds={5} />
    </div>
  );
}
