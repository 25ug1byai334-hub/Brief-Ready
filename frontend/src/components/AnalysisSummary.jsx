export default function AnalysisSummary({
  summary,
  counts,
  activeFilter,
  onSelectFilter,
}) {
  const cards = [
    {
      id: "confirmed",
      label: "Confirmed",
      count: counts.confirmed,
      classes: "border-confirmed-border bg-confirmed-bg text-confirmed-text",
      ring: "ring-confirmed-text/30",
    },
    {
      id: "unclear",
      label: "Unclear",
      count: counts.unclear,
      classes: "border-unclear-border bg-unclear-bg text-unclear-text",
      ring: "ring-unclear-text/30",
    },
    {
      id: "missing",
      label: "Missing",
      count: counts.missing,
      classes: "border-missing-border bg-missing-bg text-missing-text",
      ring: "ring-missing-text/30",
    },
    {
      id: "vague",
      label: "Vague terms",
      count: counts.vague,
      classes: "border-vague-border bg-vague-bg text-vague-text",
      ring: "ring-vague-text/30",
    },
  ];

  return (
    <div className="card p-5">
      <p className="text-sm leading-relaxed text-ink">{summary}</p>

      <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {cards.map((card) => {
          const isActive = activeFilter === card.id;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() =>
                onSelectFilter(isActive ? "all" : card.id)
              }
              className={`rounded-lg border px-3.5 py-2.5 text-left transition-all focus:outline-none focus-visible:ring-2 ${
                card.classes
              } ${isActive ? `ring-2 ${card.ring}` : "hover:opacity-90"}`}
            >
              <div className="text-xl font-semibold tabular-nums leading-none">
                {card.count}
              </div>
              <div className="mt-1.5 text-xs font-medium opacity-90">
                {card.label}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
