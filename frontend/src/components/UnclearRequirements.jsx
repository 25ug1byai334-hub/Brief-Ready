import { AlertTriangle } from "lucide-react";
import RequirementCard from "./RequirementCard.jsx";

export default function UnclearRequirements({ items, onLocateEvidence }) {
  return (
    <section aria-labelledby="unclear-heading">
      <div className="mb-3 flex items-center gap-2">
        <AlertTriangle className="h-4 w-4 text-unclear-text" />
        <h3 id="unclear-heading" className="text-sm font-semibold text-ink">
          Unclear requirements
        </h3>
        <span className="text-xs text-ink-subtle">({items.length})</span>
      </div>

      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/60 p-4 text-sm text-ink-muted">
          No ambiguous or conflicting statements were flagged in this request.
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item, idx) => (
            <RequirementCard
              key={`${item.requirement}-${idx}`}
              title={item.requirement}
              status={item.status}
              explanation={item.explanation}
              evidence={item.evidence}
              onLocateEvidence={onLocateEvidence}
            />
          ))}
        </div>
      )}
    </section>
  );
}
