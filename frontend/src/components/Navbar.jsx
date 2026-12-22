import { FileCheck2, HelpCircle } from "lucide-react";

export default function Navbar({ onOpenHelp, onGoHome, showHomeReset }) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-surface/90 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <button
          type="button"
          onClick={onGoHome}
          className="flex items-center gap-2.5 rounded-lg py-1 pr-2 text-left transition-opacity hover:opacity-85 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand/30"
          aria-label="BriefReady home"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand text-white">
            <FileCheck2 className="h-4 w-4" strokeWidth={2} />
          </span>
          <span className="text-base font-semibold tracking-tight text-ink">
            BriefReady
          </span>
        </button>

        <div className="flex items-center gap-2">
          {showHomeReset && (
            <button
              type="button"
              onClick={onGoHome}
              className="hidden rounded-lg px-3 py-1.5 text-sm font-medium text-ink-muted transition-colors hover:bg-slate-100 hover:text-ink sm:inline-flex"
            >
              New request
            </button>
          )}
          <button
            type="button"
            onClick={onOpenHelp}
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-ink-muted transition-colors hover:bg-slate-100 hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-brand/30"
          >
            <HelpCircle className="h-4 w-4" />
            <span>How it works</span>
          </button>
        </div>
      </div>
    </header>
  );
}
