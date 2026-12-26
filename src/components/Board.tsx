import { AutoRefresh } from "@/components/AutoRefresh";
import { QuestionForm } from "@/components/QuestionForm";
import { QuestionList } from "@/components/QuestionList";
import { getDeviceId, getNickname } from "@/lib/device";
import { listQuestions } from "@/lib/queries";

/** Async server component: reads cookies and the database on every request. */
export async function Board() {
  const [deviceId, nickname] = await Promise.all([getDeviceId(), getNickname()]);
  const questions = await listQuestions(deviceId);

  return (
    <div className="flex flex-col gap-8">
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
