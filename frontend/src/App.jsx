import { useState } from "react";
import { ArrowLeft, Check, Copy } from "lucide-react";
import AnalysisSummary from "./components/AnalysisSummary.jsx";
import ClientQuestions from "./components/ClientQuestions.jsx";
import ConfirmedRequirements from "./components/ConfirmedRequirements.jsx";
import DeliverablesChecklist from "./components/DeliverablesChecklist.jsx";
import HowItWorksModal from "./components/HowItWorksModal.jsx";
import MissingInformation from "./components/MissingInformation.jsx";
import Navbar from "./components/Navbar.jsx";
import OriginalRequest from "./components/OriginalRequest.jsx";
import ProjectBrief from "./components/ProjectBrief.jsx";
import RequestInput from "./components/RequestInput.jsx";
import UnclearRequirements from "./components/UnclearRequirements.jsx";
import VagueTerms from "./components/VagueTerms.jsx";
import { analyzeRequest } from "./services/api.js";
import {
  copyText,
  createEditableBrief,
  formatFullExport,
  MAX_REQUEST_CHARS,
  sortQuestionsByPriority,
} from "./utils/formatters.js";

const MAIN_TABS = [
  { id: "findings", label: "Findings" },
  { id: "brief", label: "Draft brief" },
  { id: "checklist", label: "Checklist" },
  { id: "questions", label: "Client questions" },
];

const FINDING_FILTERS = [
  { id: "all", label: "All" },
  { id: "confirmed", label: "Confirmed" },
  { id: "unclear", label: "Unclear" },
  { id: "missing", label: "Missing" },
  { id: "vague", label: "Vague terms" },
];

export default function App() {
  const [draftInput, setDraftInput] = useState("");
  const [originalRequest, setOriginalRequest] = useState("");
  const [analysisResult, setAnalysisResult] = useState(null);

  const [editableBrief, setEditableBrief] = useState(null);
  const [originalBrief, setOriginalBrief] = useState(null);
  const [checklistItems, setChecklistItems] = useState([]);
  const [clientQuestions, setClientQuestions] = useState([]);

  const [isLoading, setIsLoading] = useState(false);
  const [validationError, setValidationError] = useState("");
  const [apiError, setApiError] = useState("");

  const [activeTab, setActiveTab] = useState("findings");
  const [findingFilter, setFindingFilter] = useState("all");
  const [highlightedQuote, setHighlightedQuote] = useState("");
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [copyAllState, setCopyAllState] = useState({ status: "idle", error: null });

  const handleInputChange = (value) => {
    setDraftInput(value);
    if (validationError) setValidationError("");
    if (apiError) setApiError("");
  };

  const runAnalysis = async () => {
    if (!draftInput.trim()) {
      setValidationError("Please paste a project request before analysing.");
      return;
    }
    if (draftInput.length > MAX_REQUEST_CHARS) {
      return;
    }

    setValidationError("");
    setApiError("");
    setIsLoading(true);

    try {
      const data = await analyzeRequest(draftInput);
      const baseBrief = createEditableBrief(data.generated_brief);

      setOriginalRequest(data.original_request);
      setAnalysisResult(data);
      setOriginalBrief(baseBrief);
      setEditableBrief(baseBrief);
      setChecklistItems(
        (data.deliverables_checklist || []).map((item, idx) => ({
          id: `item-${idx}`,
          item: item.item,
          status: item.status,
          completed: Boolean(item.completed),
          edited: false,
          userAdded: false,
        }))
      );
      setClientQuestions(
        sortQuestionsByPriority(data.client_questions || []).map((q, idx) => ({
          id: `q-${idx}`,
          ...q,
          edited: false,
        }))
      );

      setActiveTab("findings");
      setFindingFilter("all");
      setHighlightedQuote("");
      setCopyAllState({ status: "idle", error: null });
    } catch (error) {
      setApiError(
        error?.message || "Something went wrong while analysing your request."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetToInput = () => {
    setAnalysisResult(null);
    setOriginalRequest("");
    setEditableBrief(null);
    setOriginalBrief(null);
    setChecklistItems([]);
    setClientQuestions([]);
    setHighlightedQuote("");
    setApiError("");
    setValidationError("");
  };

  const handleBriefFieldChange = (field, value) => {
    setEditableBrief((prev) => ({ ...prev, [field]: value }));
  };

  const handleBriefReset = () => {
    if (originalBrief) {
      setEditableBrief({ ...originalBrief });
    }
  };

  const handleToggleChecklist = (id) => {
    setChecklistItems((prev) =>
      prev.map((entry) =>
        entry.id === id ? { ...entry, completed: !entry.completed } : entry
      )
    );
  };

  const handleEditChecklist = (id, text) => {
    setChecklistItems((prev) =>
      prev.map((entry) =>
        entry.id === id
          ? { ...entry, item: text, edited: !entry.userAdded }
          : entry
      )
    );
  };

  const handleAddChecklist = (text) => {
    setChecklistItems((prev) => [
      ...prev,
      {
        id: `user-${Date.now()}`,
        item: text,
        status: "Confirmed",
        completed: false,
        edited: false,
        userAdded: true,
      },
    ]);
  };

  const handleRemoveChecklist = (id) => {
    setChecklistItems((prev) => prev.filter((entry) => entry.id !== id));
  };

  const handleEditQuestion = (id, text) => {
    setClientQuestions((prev) =>
      prev.map((q) => (q.id === id ? { ...q, question: text, edited: true } : q))
    );
  };

  const handleCopyAll = async () => {
    const fullText = formatFullExport({
      originalRequest,
      brief: editableBrief,
      checklist: checklistItems,
      questions: clientQuestions,
    });
    const result = await copyText(fullText);
    if (result.ok) {
      setCopyAllState({ status: "copied", error: null });
      window.setTimeout(
        () => setCopyAllState({ status: "idle", error: null }),
        2200
      );
    } else {
      setCopyAllState({ status: "error", error: result.error });
    }
  };

  const handleSummaryFilter = (filterId) => {
    setActiveTab("findings");
    setFindingFilter(filterId);
  };

  const handleLocateEvidence = (quote) => {
    setHighlightedQuote(quote);
  };

  const counts = analysisResult
    ? {
        confirmed: analysisResult.confirmed_requirements.length,
        unclear: analysisResult.unclear_requirements.length,
        missing: analysisResult.missing_information.length,
        vague: analysisResult.vague_terms.length,
      }
    : null;

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <Navbar
        onOpenHelp={() => setIsHelpOpen(true)}
        onGoHome={handleResetToInput}
        showHomeReset={Boolean(analysisResult)}
      />

      <main className="flex-1">
        {!analysisResult ? (
          <RequestInput
            value={draftInput}
            onChange={handleInputChange}
            onSubmit={runAnalysis}
            isLoading={isLoading}
            validationError={validationError}
            apiError={apiError}
            onRetry={runAnalysis}
          />
        ) : (
          <div className="mx-auto max-w-6xl px-4 pb-16 pt-8 sm:px-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h1 className="text-2xl font-semibold tracking-tight text-ink">
                  Project request analysis
                </h1>
                <p className="mt-1 text-sm text-ink-muted">
                  Review verified evidence, confirm open decisions, and edit
                  your draft before sharing.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyAll}
                  className="btn-secondary"
                >
                  {copyAllState.status === "copied" ? (
                    <>
                      <Check className="h-4 w-4 text-confirmed-text" />
                      <span>Copied all</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      <span>Copy all</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleResetToInput}
                  className="btn-primary"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Analyse another</span>
                </button>
              </div>
            </div>

            {copyAllState.error && (
              <p className="mt-4 rounded-lg border border-missing-border bg-missing-bg px-4 py-2.5 text-xs text-missing-text">
                {copyAllState.error}
              </p>
            )}

            <div className="mt-6 grid gap-6 lg:grid-cols-12 lg:items-start">
              <div className="lg:col-span-4">
                <OriginalRequest
                  text={originalRequest}
                  highlightedQuote={highlightedQuote}
                  onClearHighlight={() => setHighlightedQuote("")}
                />
              </div>

              <div className="space-y-5 lg:col-span-8">
                <AnalysisSummary
                  summary={analysisResult.summary}
                  counts={counts}
                  activeFilter={activeTab === "findings" ? findingFilter : null}
                  onSelectFilter={handleSummaryFilter}
                />

                <div
                  role="tablist"
                  aria-label="Analysis sections"
                  className="flex gap-1 overflow-x-auto border-b border-slate-200"
                >
                  {MAIN_TABS.map((tab) => {
                    const isActive = activeTab === tab.id;
                    const tabCount =
                      tab.id === "checklist"
                        ? checklistItems.length
                        : tab.id === "questions"
                        ? clientQuestions.length
                        : null;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => setActiveTab(tab.id)}
                        className={`relative whitespace-nowrap px-4 py-2.5 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand/30 ${
                          isActive
                            ? "text-brand"
                            : "text-ink-muted hover:text-ink"
                        }`}
                      >
                        <span>{tab.label}</span>
                        {tabCount !== null && (
                          <span className="ml-1.5 rounded-full bg-slate-100 px-1.5 py-0.5 text-[11px] tabular-nums text-ink-muted">
                            {tabCount}
                          </span>
                        )}
                        {isActive && (
                          <span className="absolute inset-x-0 bottom-0 h-0.5 bg-brand" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {activeTab === "findings" && (
                  <div className="space-y-6">
                    <div className="flex flex-wrap gap-1.5">
                      {FINDING_FILTERS.map((filter) => {
                        const active = findingFilter === filter.id;
                        return (
                          <button
                            key={filter.id}
                            type="button"
                            onClick={() => setFindingFilter(filter.id)}
                            className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                              active
                                ? "border-brand bg-brand text-white"
                                : "border-slate-200 bg-white text-ink-muted hover:bg-slate-50"
                            }`}
                          >
                            {filter.label}
                          </button>
                        );
                      })}
                    </div>

                    {(findingFilter === "all" || findingFilter === "confirmed") && (
                      <ConfirmedRequirements
                        items={analysisResult.confirmed_requirements}
                        onLocateEvidence={handleLocateEvidence}
                      />
                    )}
                    {(findingFilter === "all" || findingFilter === "unclear") && (
                      <UnclearRequirements
                        items={analysisResult.unclear_requirements}
                        onLocateEvidence={handleLocateEvidence}
                      />
                    )}
                    {(findingFilter === "all" || findingFilter === "missing") && (
                      <MissingInformation
                        items={analysisResult.missing_information}
                      />
                    )}
                    {(findingFilter === "all" || findingFilter === "vague") && (
                      <VagueTerms
                        items={analysisResult.vague_terms}
                        onLocateEvidence={handleLocateEvidence}
                      />
                    )}
                  </div>
                )}

                {activeTab === "brief" && editableBrief && (
                  <ProjectBrief
                    brief={editableBrief}
                    originalBrief={originalBrief}
                    onChangeField={handleBriefFieldChange}
                    onReset={handleBriefReset}
                  />
                )}

                {activeTab === "checklist" && (
                  <DeliverablesChecklist
                    items={checklistItems}
                    onToggle={handleToggleChecklist}
                    onEditItem={handleEditChecklist}
                    onAddItem={handleAddChecklist}
                    onRemoveItem={handleRemoveChecklist}
                  />
                )}

                {activeTab === "questions" && (
                  <ClientQuestions
                    questions={clientQuestions}
                    onEditQuestion={handleEditQuestion}
                  />
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="border-t border-slate-200/80 bg-surface py-4">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 text-xs text-ink-subtle sm:flex-row sm:px-6">
          <span>BriefReady — Project brief clarification tool</span>
          <span>
            No accounts or database storage. Requests are processed as text and
            not logged in full.
          </span>
        </div>
      </footer>

      <HowItWorksModal
        isOpen={isHelpOpen}
        onClose={() => setIsHelpOpen(false)}
      />
    </div>
  );
}
