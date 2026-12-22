import { CheckCircle2 } from "lucide-react";
import RequirementCard from "./RequirementCard.jsx";

export default function ConfirmedRequirements({ items, onLocateEvidence }) {
  return (
    <section aria-labelledby="confirmed-heading">
      <div className="mb-3 flex items-center gap-2">
        <CheckCircle2 className="h-4 w-4 text-confirmed-text" />
        <h3 id="confirmed-heading" className="text-sm font-semibold text-ink">
          Confirmed requirements
        </h3>
        <span className="text-xs text-ink-subtle">({items.length})</span>
      </div>

      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/60 p-4 text-sm text-ink-muted">
          No explicit requirements could be confirmed from this message. Ask the
          client to define what should be built before estimating scope.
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
