import { FileText, X } from "lucide-react";

function renderHighlightedText(text, highlightQuote) {
  if (!highlightQuote || !highlightQuote.trim()) {
    return text;
  }

  const lowerText = text.toLowerCase();
  const lowerQuote = highlightQuote.trim().toLowerCase();
  const index = lowerText.indexOf(lowerQuote);

  if (index === -1) {
    return text;
  }

  const before = text.slice(0, index);
  const match = text.slice(index, index + highlightQuote.trim().length);
  const after = text.slice(index + highlightQuote.trim().length);

  return (
    <>
      {before}
      <mark className="evidence-highlight">{match}</mark>
      {after}
    </>
  );
}

export default function OriginalRequest({
  text,
  highlightedQuote,
  onClearHighlight,
}) {
  return (
    <aside className="card p-5 lg:sticky lg:top-24">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <FileText className="h-4 w-4 text-ink-muted" />
          <h2 className="text-sm font-semibold text-ink">Original request</h2>
        </div>
        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-ink-muted">
          Read-only
        </span>
      </div>

      <p className="mt-2 text-xs text-ink-subtle">
        Kept unchanged so you can verify every finding and quote against the
        client&apos;s wording.
      </p>

      <div className="mt-3 max-h-[55vh] overflow-y-auto whitespace-pre-wrap rounded-lg border border-slate-200 bg-slate-50/80 p-3.5 text-sm leading-relaxed text-ink">
        {renderHighlightedText(text, highlightedQuote)}
      </div>

      {highlightedQuote && (
        <div className="mt-3 flex items-center justify-between gap-2 rounded-lg border border-unclear-border bg-unclear-bg px-3 py-2 text-xs text-unclear-text">
          <span className="truncate">
            Highlighting: &ldquo;{highlightedQuote}&rdquo;
          </span>
          <button
            type="button"
            onClick={onClearHighlight}
            className="shrink-0 rounded p-0.5 hover:bg-amber-200/50"
            aria-label="Clear highlight"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </aside>
  );
}
