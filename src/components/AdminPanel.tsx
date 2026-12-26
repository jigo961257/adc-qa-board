import {
  deleteEverything,
  deleteQuestion,
  deleteSurveyData,
  logout,
  setAnswered,
  setHidden,
} from "@/actions/admin";
import { requireAdmin } from "@/lib/admin-auth";
import { formatTime } from "@/lib/format";
import { getStats, getSurveyCounts, listAllQuestions } from "@/lib/queries";
import { DEPTH_HIGH, DEPTH_LOW, depthFor, type ToolStat } from "@/lib/stats";

function Confirm({
  label,
  confirmLabel,
  action,
}: {
  label: string;
  confirmLabel: string;
  action: () => Promise<void>;
}) {
  // Two steps on purpose: open, then confirm. No browser pop-up needed.
  return (
    <details>
      <summary className="btn btn-secondary min-h-11 list-none [&::-webkit-details-marker]:hidden">
        {label}
      </summary>
      <form action={action} className="mt-2">
        <button type="submit" className="btn btn-danger min-h-11">
          {confirmLabel}
        </button>
      </form>
    </details>
  );
}

function DepthColumn({ title, hint, tools }: { title: string; hint: string; tools: ToolStat[] }) {
  return (
    <div className="card">
      <h3 className="font-display text-lead font-bold">{title}</h3>
      <p className="mb-3 text-meta text-ink-2">{hint}</p>
      {tools.length === 0 ? (
        <p className="text-body text-ink-2">None</p>
      ) : (
        <ul className="flex flex-col gap-1 text-body">
          {tools.map((tool) => (
            <li key={tool.id} className="flex justify-between gap-4">
              <span>{tool.label}</span>
              <span className="text-ink-2 tabular-nums">{tool.percent}%</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Host only. Every action it calls checks the host session again. */
export async function AdminPanel() {
  await requireAdmin();
  const [questions, stats, counts] = await Promise.all([
    listAllQuestions(),
    getStats(),
    getSurveyCounts(),
  ]);

  const tools = stats.groups.flatMap((group) => group.tools).sort((a, b) => b.percent - a.percent);
  const explain = tools.filter((tool) => depthFor(tool.percent) === "explain");
  const demo = tools.filter((tool) => depthFor(tool.percent) === "demo");
  const skim = tools.filter((tool) => depthFor(tool.percent) === "skim");

  return (
    <div className="flex flex-col gap-12">
      <section aria-label="Shortcuts" className="flex flex-wrap items-center gap-3">
        <a href="/screen" target="_blank" rel="noopener noreferrer" className="btn btn-secondary">
          Projector: questions
        </a>
        <a href="/results" target="_blank" rel="noopener noreferrer" className="btn btn-secondary">
          Projector: the room
        </a>
        <form action={logout}>
          <button type="submit" className="btn btn-secondary">
            Log out
          </button>
        </form>
      </section>

      <section aria-labelledby="depth-title">
        <h2 id="depth-title" className="font-display text-lead font-bold">
          How deep to go
        </h2>
        <p className="mb-4 mt-1 text-body text-ink-2">
          From {stats.total} survey {stats.total === 1 ? "answer" : "answers"}. Under {DEPTH_LOW}%
          have used a tool: explain it. Over {DEPTH_HIGH}%: skim it.
        </p>
        {stats.total === 0 ? (
          <p className="card text-body text-ink-2">No survey answers yet.</p>
        ) : (
          <div className="grid gap-4 md:grid-cols-3">
            <DepthColumn title="Explain it" hint={`Under ${DEPTH_LOW}% have used it`} tools={explain} />
            <DepthColumn title="Short demo" hint={`${DEPTH_LOW}% to ${DEPTH_HIGH}%`} tools={demo} />
            <DepthColumn title="Skim it" hint={`Over ${DEPTH_HIGH}% have used it`} tools={skim} />
          </div>
        )}
      </section>

      <section aria-labelledby="questions-title">
        <h2 id="questions-title" className="mb-4 font-display text-lead font-bold">
          Questions ({questions.length})
        </h2>
        {questions.length === 0 ? (
          <p className="card text-body text-ink-2">No questions yet.</p>
        ) : (
          <ul className="flex flex-col gap-4">
            {questions.map((question) => (
              <li key={question.id} className="card flex flex-col gap-3">
                <p className="text-body [overflow-wrap:anywhere]">{question.text}</p>
                <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-meta text-ink-2">
                  <span className="font-semibold text-ink">{question.nickname}</span>
                  <span aria-hidden="true">·</span>
                  <span>{formatTime(question.createdAt)}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {question.votes} {question.votes === 1 ? "vote" : "votes"}
                  </span>
                  {question.hidden ? <span className="chip bg-red-tint text-ink">Hidden</span> : null}
                  {question.answered ? (
                    <span className="chip bg-teal-tint text-ink">Answered</span>
                  ) : null}
                </p>
                <div className="flex flex-wrap items-start gap-2">
                  <form action={setHidden.bind(null, question.id, !question.hidden)}>
                    <button type="submit" className="btn btn-secondary min-h-11">
                      {question.hidden ? "Show" : "Hide"}
                    </button>
                  </form>
                  <form action={setAnswered.bind(null, question.id, !question.answered)}>
                    <button type="submit" className="btn btn-secondary min-h-11">
                      {question.answered ? "Mark unanswered" : "Mark answered"}
                    </button>
                  </form>
                  <Confirm
                    label="Delete…"
                    confirmLabel="Yes, delete this question"
                    action={deleteQuestion.bind(null, question.id)}
                  />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="data-title" className="flex flex-col gap-4">
        <h2 id="data-title" className="font-display text-lead font-bold">
          Survey data
        </h2>
        <p className="text-body text-ink-2">
          {counts.total} {counts.total === 1 ? "answer" : "answers"}, {counts.optedIn} with an email
          to contact. The download has names and emails: keep it private.
        </p>
        <div className="flex flex-wrap items-start gap-2">
          <a href="/admin/export" className="btn btn-secondary min-h-11">
            Download CSV
          </a>
          <Confirm
            label="Delete survey data…"
            confirmLabel="Yes, delete all survey data"
            action={deleteSurveyData}
          />
          <Confirm
            label="Delete everything…"
            confirmLabel="Yes, delete questions, votes and survey data"
            action={deleteEverything}
          />
        </div>
      </section>
    </div>
  );
}
