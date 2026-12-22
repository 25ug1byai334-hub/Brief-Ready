import { Quote, Search } from "lucide-react";

const STATUS_STYLES = {
  Confirmed: "border-confirmed-border bg-confirmed-bg text-confirmed-text",
  Unclear: "border-unclear-border bg-unclear-bg text-unclear-text",
  Missing: "border-missing-border bg-missing-bg text-missing-text",
  "Vague term": "border-vague-border bg-vague-bg text-vague-text",
};

export default function RequirementCard({
  title,
  status,
  explanation,
  evidence,
  onLocateEvidence,
}) {
  const badgeStyle = STATUS_STYLES[status] || STATUS_STYLES.Missing;

  return (
    <article className="card p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h4 className="text-sm font-semibold text-ink sm:text-[15px]">
          {title}
        </h4>
        <span
          className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${badgeStyle}`}
        >
          {status}
        </span>
      </div>

      <p className="mt-2 text-sm leading-relaxed text-ink-muted">
        {explanation}
      </p>

      {evidence ? (
        <div className="mt-3 flex flex-col gap-2 rounded-lg border border-slate-200/90 bg-slate-50/75 px-3 py-2.5 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-2 text-xs leading-relaxed text-ink">
            <Quote className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-subtle" />
            <span className="font-mono text-[12px]">&ldquo;{evidence}&rdquo;</span>
          </div>
          {onLocateEvidence && (
            <button
              type="button"
              onClick={() => onLocateEvidence(evidence)}
              className="inline-flex shrink-0 items-center gap-1 self-start rounded px-1.5 py-0.5 text-xs font-medium text-brand transition-colors hover:bg-brand-soft"
            >
              <Search className="h-3 w-3" />
              <span>Highlight</span>
            </button>
          )}
        </div>
      ) : (
        <p className="mt-3 text-xs italic text-ink-subtle">
          No supporting quote in the request.
        </p>
      )}
    </article>
  );
}
