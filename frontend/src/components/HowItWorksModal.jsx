import { useEffect } from "react";
import { ShieldCheck, X } from "lucide-react";

export default function HowItWorksModal({ isOpen, onClose }) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="how-it-works-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-2xl border border-slate-200 bg-surface p-6 shadow-elevated sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="how-it-works-title"
              className="text-lg font-semibold text-ink"
            >
              How BriefReady works
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              Evidence-first review of client requests before work begins.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-ink-muted transition-colors hover:bg-slate-100 hover:text-ink"
            aria-label="Close dialog"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <ol className="mt-5 space-y-3 text-sm text-ink">
          <li className="flex gap-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-soft text-xs font-semibold text-brand">
              1
            </span>
            <span>
              Paste an email, chat message, or project request as plain text.
            </span>
          </li>
          <li className="flex gap-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-soft text-xs font-semibold text-brand">
              2
            </span>
            <span>
              Every detail is sorted into three groups, with verbatim quotes
              checked against your original wording.
            </span>
          </li>
          <li className="flex gap-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-soft text-xs font-semibold text-brand">
              3
            </span>
            <span>
              Edit the draft brief, checklist, and prioritised client questions,
              then copy each section separately.
            </span>
          </li>
        </ol>

        <div className="mt-5 grid gap-2.5 sm:grid-cols-3">
          <div className="rounded-lg border border-confirmed-border bg-confirmed-bg p-3">
            <span className="text-xs font-semibold text-confirmed-text">
              Confirmed
            </span>
            <p className="mt-1 text-xs leading-relaxed text-ink-muted">
              Explicitly stated with exact supporting text.
            </p>
          </div>
          <div className="rounded-lg border border-unclear-border bg-unclear-bg p-3">
            <span className="text-xs font-semibold text-unclear-text">
              Unclear
            </span>
            <p className="mt-1 text-xs leading-relaxed text-ink-muted">
              Mentioned, but vague, incomplete, or conflicting.
            </p>
          </div>
          <div className="rounded-lg border border-missing-border bg-missing-bg p-3">
            <span className="text-xs font-semibold text-missing-text">
              Missing
            </span>
            <p className="mt-1 text-xs leading-relaxed text-ink-muted">
              Relevant decision not stated anywhere in the text.
            </p>
          </div>
        </div>

        <div className="mt-5 flex items-start gap-2.5 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-3 text-xs leading-relaxed text-ink-muted">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
          <p>
            Privacy note: Submitted requests are sent to the backend and
            configured language model for analysis only. No accounts or database
            storage are used, and full messages are not logged by default.
            Review the generated brief before sharing it with clients.
          </p>
        </div>

        <div className="mt-6 flex justify-end">
          <button type="button" onClick={onClose} className="btn-primary">
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}
