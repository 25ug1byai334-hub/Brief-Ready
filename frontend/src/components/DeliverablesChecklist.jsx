import { useState } from "react";
import { Check, Copy, Plus, Trash2 } from "lucide-react";
import { copyText, formatChecklistText } from "../utils/formatters.js";

export default function DeliverablesChecklist({
  items,
  onToggle,
  onEditItem,
  onAddItem,
  onRemoveItem,
}) {
  const [newItemText, setNewItemText] = useState("");
  const [copyState, setCopyState] = useState({ status: "idle", error: null });

  const completedCount = items.filter((item) => item.completed).length;

  const handleAdd = (event) => {
    event.preventDefault();
    const trimmed = newItemText.trim();
    if (!trimmed) return;
    onAddItem(trimmed);
    setNewItemText("");
  };

  const handleCopy = async () => {
    const result = await copyText(formatChecklistText(items));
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
          <h3 className="text-base font-semibold text-ink">
            Deliverables checklist
          </h3>
          <p className="mt-0.5 text-xs text-ink-muted">
            {items.length > 0
              ? `${completedCount} of ${items.length} checked. Only confirmed deliverables are generated automatically.`
              : "Generated items include only deliverables supported by the request."}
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
              <span>Copied checklist</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>Copy checklist</span>
            </>
          )}
        </button>
      </div>

      {copyState.error && (
        <p className="mt-3 rounded-lg border border-missing-border bg-missing-bg px-3 py-2 text-xs text-missing-text">
          {copyState.error}
        </p>
      )}

      {items.length === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-5 text-center text-sm text-ink-muted">
          No deliverables were explicitly confirmed in the client&apos;s request.
          Avoid adding assumed deliverables until the client confirms scope.
        </div>
      ) : (
        <ul className="mt-4 divide-y divide-slate-100">
          {items.map((entry) => (
            <li
              key={entry.id}
              className="flex items-start gap-3 py-3 first:pt-1 last:pb-1"
            >
              <input
                type="checkbox"
                checked={entry.completed}
                onChange={() => onToggle(entry.id)}
                aria-label={`Mark ${entry.item} complete`}
                className="mt-2 h-4 w-4 shrink-0 cursor-pointer rounded border-slate-300 text-brand focus:ring-brand/30"
              />
              <div className="min-w-0 flex-1">
                <input
                  type="text"
                  value={entry.item}
                  onChange={(e) => onEditItem(entry.id, e.target.value)}
                  aria-label="Edit deliverable item"
                  className={`field-input py-1.5 text-sm ${
                    entry.completed ? "text-ink-subtle line-through" : "text-ink"
                  }`}
                />
                <div className="mt-1.5 flex flex-wrap items-center gap-2">
                  {entry.userAdded ? (
                    <span className="rounded border border-dashed border-slate-300 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-ink-muted">
                      Added by you
                    </span>
                  ) : entry.edited ? (
                    <span className="rounded border border-dashed border-slate-300 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-ink-muted">
                      User-edited
                    </span>
                  ) : (
                    <span className="rounded-full border border-confirmed-border bg-confirmed-bg px-2 py-0.5 text-[11px] font-medium text-confirmed-text">
                      Confirmed
                    </span>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => onRemoveItem(entry.id)}
                className="mt-1 rounded-lg p-1.5 text-ink-subtle transition-colors hover:bg-missing-bg hover:text-missing-text"
                aria-label="Remove deliverable"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={handleAdd} className="mt-5 flex gap-2 border-t border-slate-100 pt-4">
        <input
          type="text"
          value={newItemText}
          onChange={(e) => setNewItemText(e.target.value)}
          placeholder="Add a deliverable manually (marked Added by you)"
          className="field-input flex-1"
        />
        <button
          type="submit"
          disabled={!newItemText.trim()}
          className="btn-secondary shrink-0"
        >
          <Plus className="h-4 w-4" />
          <span>Add</span>
        </button>
      </form>
    </div>
  );
}
