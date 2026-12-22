import { AlertCircle, ArrowRight, Loader2 } from "lucide-react";
import { MAX_REQUEST_CHARS, SAMPLE_REQUESTS } from "../utils/formatters.js";

export default function RequestInput({
  value,
  onChange,
  onSubmit,
  isLoading,
  validationError,
  apiError,
  onRetry,
}) {
  const charCount = value.length;
  const isOverLimit = charCount > MAX_REQUEST_CHARS;
  const isEmpty = !value.trim();
  const isDisabled = isEmpty || isOverLimit || isLoading;

  const handleKeyDown = (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key === "Enter" && !isDisabled) {
      event.preventDefault();
      onSubmit();
    }
  };

  return (
    <section className="mx-auto max-w-3xl px-4 pb-16 pt-12 sm:px-6 sm:pt-16">
      <div className="text-center">
        <p className="text-xs font-semibold uppercase tracking-wider text-brand">
          Project Brief Review
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          Turn vague project requests into clear briefs
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-base leading-relaxed text-ink-muted">
          Paste a client message to see what is explicitly confirmed, what needs
          clarification, and what is missing before work begins.
        </p>
      </div>

      <div className="card mt-8 p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor="project-request-input"
            className="text-sm font-medium text-ink"
          >
            Paste the project request
          </label>
          <span
            className={`text-xs tabular-nums ${
              isOverLimit ? "font-medium text-missing-text" : "text-ink-subtle"
            }`}
          >
            {charCount.toLocaleString()} / {MAX_REQUEST_CHARS.toLocaleString()}{" "}
            characters
          </span>
        </div>

        <textarea
          id="project-request-input"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isLoading}
          rows={7}
          placeholder="Example: Build a modern website quickly for my restaurant."
          className={`field-input mt-2.5 resize-y text-[15px] leading-relaxed ${
            isOverLimit
              ? "border-missing-border focus:border-missing-text focus:ring-missing-text/15"
              : ""
          }`}
        />

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-xs text-ink-subtle">Try an example:</span>
          {SAMPLE_REQUESTS.map((sample) => (
            <button
              key={sample.label}
              type="button"
              disabled={isLoading}
              onClick={() => onChange(sample.text)}
              className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-ink-muted transition-colors hover:border-brand-border hover:bg-brand-soft hover:text-brand disabled:opacity-50"
            >
              {sample.label}
            </button>
          ))}
        </div>

        {(validationError || isOverLimit) && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-lg border border-missing-border bg-missing-bg px-3.5 py-2.5 text-sm text-missing-text"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              {isOverLimit
                ? `This message is ${(
                    charCount - MAX_REQUEST_CHARS
                  ).toLocaleString()} characters over the ${MAX_REQUEST_CHARS.toLocaleString()}-character limit. Remove unrelated thread history and try again.`
                : validationError}
            </span>
          </div>
        )}

        {apiError && (
          <div
            role="alert"
            className="mt-4 flex flex-col gap-3 rounded-lg border border-missing-border bg-missing-bg px-4 py-3 text-sm text-missing-text sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-2">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <div>
                <p className="font-medium">Analysis could not be completed</p>
                <p className="mt-0.5 text-xs leading-relaxed text-missing-text/90">
                  {apiError} Your pasted text has been preserved.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onRetry}
              disabled={isDisabled}
              className="btn-secondary shrink-0 border-missing-border bg-white text-missing-text hover:bg-missing-bg"
            >
              Retry
            </button>
          </div>
        )}

        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-ink-subtle">
            Your request is analysed as text. Review the result before sharing it.
          </p>

          <button
            type="button"
            onClick={onSubmit}
            disabled={isDisabled}
            className="btn-primary min-w-[168px]"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Analysing...</span>
              </>
            ) : (
              <>
                <span>Analyse request</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </div>
      </div>

      {isLoading && (
        <div
          role="status"
          aria-live="polite"
          className="mt-5 flex items-center justify-center gap-3 rounded-xl border border-brand-border bg-brand-soft px-4 py-3.5 text-sm text-brand"
        >
          <Loader2 className="h-4 w-4 animate-spin shrink-0" />
          <span>Reviewing requirements and checking for missing details...</span>
        </div>
      )}
    </section>
  );
}
