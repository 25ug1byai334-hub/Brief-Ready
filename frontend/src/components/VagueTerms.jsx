import { MessageSquareWarning } from "lucide-react";
import RequirementCard from "./RequirementCard.jsx";

export default function VagueTerms({ items, onLocateEvidence }) {
  return (
    <section aria-labelledby="vague-heading">
      <div className="mb-3 flex items-center gap-2">
        <MessageSquareWarning className="h-4 w-4 text-vague-text" />
        <h3 id="vague-heading" className="text-sm font-semibold text-ink">
          Vague terms
        </h3>
        <span className="text-xs text-ink-subtle">({items.length})</span>
      </div>

      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/60 p-4 text-sm text-ink-muted">
          No subjective or vague terms were flagged.
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item, idx) => (
            <RequirementCard
              key={`${item.term}-${idx}`}
              title={`"${item.term}"`}
              status="Vague term"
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
