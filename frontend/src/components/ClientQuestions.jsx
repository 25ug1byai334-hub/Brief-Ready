import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { copyText, formatQuestionsText } from "../utils/formatters.js";

const PRIORITY_STYLES = {
  High: "border-missing-border bg-missing-bg text-missing-text",
  Medium: "border-unclear-border bg-unclear-bg text-unclear-text",
  Low: "border-slate-200 bg-slate-100 text-ink-muted",
};

const PRIORITIES = ["All", "High", "Medium", "Low"];

export default function ClientQuestions({ questions, onEditQuestion }) {
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [copyState, setCopyState] = useState({ status: "idle", error: null });

  const filtered =
    priorityFilter === "All"
      ? questions
      : questions.filter((q) => q.priority === priorityFilter);

  const handleCopy = async () => {
    const result = await copyText(formatQuestionsText(filtered));
    if (result.ok) {
      setCopyState({ status: "copied", error: null });
      window.setTimeout(
        () => setCopyState({ status: "idle", error: null }),
        2200
      );
    } else {
      setCopyState({ status: "error", error: result.error });
    }
  };

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h3 className="text-base font-semibold text-ink">Client questions</h3>
          <p className="mt-0.5 text-xs text-ink-muted">
            Prioritised with scope blockers first. Edit phrasing before sending
            to the client.
          </p>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="btn-primary text-xs"
        >
          {copyState.status === "copied" ? (
            <>
              <Check className="h-3.5 w-3.5" />
              <span>Copied questions</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>Copy questions</span>
            </>
          )}
        </button>
      </div>

      {copyState.error && (
        <p className="mt-3 rounded-lg border border-missing-border bg-missing-bg px-3 py-2 text-xs text-missing-text">
          {copyState.error}
        </p>
      )}

      {questions.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {PRIORITIES.map((level) => {
            const count =
              level === "All"
                ? questions.length
                : questions.filter((q) => q.priority === level).length;
            const active = priorityFilter === level;
            return (
              <button
                key={level}
                type="button"
                onClick={() => setPriorityFilter(level)}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                  active
                    ? "border-brand bg-brand text-white"
                    : "border-slate-200 bg-white text-ink-muted hover:bg-slate-50"
                }`}
              >
                {level} ({count})
              </button>
            );
          })}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-5 text-center text-sm text-ink-muted">
          {questions.length === 0
            ? "No clarification questions were needed for this request."
            : `No ${priorityFilter.toLowerCase()}-priority questions in this analysis.`}
        </div>
      ) : (
        <ol className="mt-4 space-y-3">
          {filtered.map((q, index) => (
            <li
              key={q.id}
              className="rounded-xl border border-slate-200/90 bg-slate-50/50 p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold tabular-nums text-ink-subtle">
                    Q{index + 1}
                  </span>
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                      PRIORITY_STYLES[q.priority] || PRIORITY_STYLES.Low
                    }`}
                  >
                    {q.priority} priority
                  </span>
                  <span className="rounded bg-white px-2 py-0.5 text-[11px] text-ink-muted border border-slate-200">
                    {q.related_field}
                  </span>
                </div>
                {q.edited && (
                  <span className="rounded border border-dashed border-slate-300 bg-white px-1.5 py-0.5 text-[11px] text-ink-muted">
                    User-edited
                  </span>
                )}
              </div>

              <textarea
                rows={2}
                value={q.question}
                onChange={(e) => onEditQuestion(q.id, e.target.value)}
                aria-label={`Edit question ${index + 1}`}
                className="field-input mt-2.5 resize-y bg-white text-sm font-medium text-ink"
              />

              <p className="mt-2 text-xs leading-relaxed text-ink-muted">
                <span className="font-medium text-ink">Reason:</span> {q.reason}
              </p>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
