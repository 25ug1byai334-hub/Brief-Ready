import { CircleDashed } from "lucide-react";
import RequirementCard from "./RequirementCard.jsx";

export default function MissingInformation({ items }) {
  return (
    <section aria-labelledby="missing-heading">
      <div className="mb-3 flex items-center gap-2">
        <CircleDashed className="h-4 w-4 text-missing-text" />
        <h3 id="missing-heading" className="text-sm font-semibold text-ink">
          Missing decisions
        </h3>
        <span className="text-xs text-ink-subtle">({items.length})</span>
      </div>

      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/60 p-4 text-sm text-ink-muted">
          No major missing decisions were detected.
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item, idx) => (
            <RequirementCard
              key={`${item.field}-${idx}`}
              title={item.field}
              status={item.status}
              explanation={item.reason}
              evidence={null}
            />
          ))}
        </div>
      )}
    </section>
  );
}
