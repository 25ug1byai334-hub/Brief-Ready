import { useState } from "react";
import { Check, Copy, Info, RotateCcw } from "lucide-react";
import { copyText, formatBriefText } from "../utils/formatters.js";

const FIELDS = [
  {
    key: "project_overview",
    label: "Project overview",
    rows: 3,
    hint: "Generated strictly from stated details.",
  },
  {
    key: "confirmed_scope",
    label: "Confirmed scope",
    rows: 3,
    hint: "One item per line. Unresolved items should remain marked To be confirmed.",
  },
  {
    key: "project_constraints",
    label: "Constraints",
    rows: 2,
    hint: "Budget, platform, compliance, or technical boundaries (one per line).",
  },
  {
    key: "client_responsibilities",
    label: "Client responsibilities",
    rows: 2,
    hint: "Assets, copy, approvals, or accounts supplied by the client (one per line).",
  },
  {
    key: "freelancer_responsibilities",
    label: "Freelancer / team responsibilities",
    rows: 2,
    hint: "Tasks assigned to the delivery team (one per line).",
  },
  {
    key: "timeline",
    label: "Timeline",
    rows: 1,
    hint: "Specific dates only; leave as To be confirmed if unknown.",
  },
  {
    key: "definition_of_done",
    label: "Definition of done",
    rows: 2,
    hint: "Criteria used to confirm the work is complete (one per line).",
  },
];

export default function ProjectBrief({
  brief,
  originalBrief,
  onChangeField,
  onReset,
}) {
  const [copyState, setCopyState] = useState({ status: "idle", error: null });

  const isFieldEdited = (key) => brief[key] !== originalBrief[key];
  const anyEdited =
    isFieldEdited("project_title") ||
    FIELDS.some((field) => isFieldEdited(field.key));

  const handleCopy = async () => {
    const result = await copyText(formatBriefText(brief));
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
    <div className="space-y-4">
      <div className="flex flex-col gap-3 rounded-xl border border-brand-border bg-brand-soft/80 px-4 py-3 text-xs leading-relaxed text-brand sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-2">
          <Info className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            <strong className="font-semibold">
              Draft — not client approval.
            </strong>{" "}
            Fields marked &ldquo;To be confirmed&rdquo; remain open until the
            client agrees. Edits you make here do not alter the original request
            or claim backing from source quotes.
          </p>
        </div>
        {anyEdited && (
          <span className="shrink-0 rounded-full border border-dashed border-slate-400 bg-white px-2.5 py-0.5 text-[11px] font-medium text-ink-muted">
            User-edited
          </span>
        )}
      </div>

      <div className="card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-base font-semibold text-ink">Draft brief</h3>
            <p className="mt-0.5 text-xs text-ink-muted">
              Review and adjust any section before copying.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {anyEdited && (
              <button
                type="button"
                onClick={onReset}
                className="btn-secondary text-xs"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleCopy}
              className="btn-primary text-xs"
            >
              {copyState.status === "copied" ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span>Copied brief</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy brief</span>
                </>
              )}
            </button>
          </div>
        </div>

        {copyState.error && (
          <p className="mt-3 rounded-lg border border-missing-border bg-missing-bg px-3 py-2 text-xs text-missing-text">
            {copyState.error}
          </p>
        )}

        <div className="mt-5 space-y-4">
          <div>
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="brief-project-title"
                className="text-xs font-semibold uppercase tracking-wide text-ink-muted"
              >
                Project title
              </label>
              {isFieldEdited("project_title") && (
                <span className="rounded border border-dashed border-slate-300 bg-slate-50 px-1.5 py-0.5 text-[11px] text-ink-muted">
                  User-edited
                </span>
              )}
            </div>
            <input
              id="brief-project-title"
              type="text"
              value={brief.project_title}
              onChange={(e) => onChangeField("project_title", e.target.value)}
              className="field-input mt-1.5 font-medium"
            />
          </div>

          {FIELDS.map((field) => {
            const edited = isFieldEdited(field.key);
            return (
              <div key={field.key}>
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor={`brief-${field.key}`}
                    className="text-xs font-semibold uppercase tracking-wide text-ink-muted"
                  >
                    {field.label}
                  </label>
                  {edited && (
                    <span className="rounded border border-dashed border-slate-300 bg-slate-50 px-1.5 py-0.5 text-[11px] text-ink-muted">
                      User-edited
                    </span>
                  )}
                </div>
                {field.rows === 1 ? (
                  <input
                    id={`brief-${field.key}`}
                    type="text"
                    value={brief[field.key]}
                    onChange={(e) => onChangeField(field.key, e.target.value)}
                    className="field-input mt-1.5"
                  />
                ) : (
                  <textarea
                    id={`brief-${field.key}`}
                    rows={field.rows}
                    value={brief[field.key]}
                    onChange={(e) => onChangeField(field.key, e.target.value)}
                    className="field-input mt-1.5 resize-y leading-relaxed"
                  />
                )}
                <p className="mt-1 text-[11px] text-ink-subtle">{field.hint}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
