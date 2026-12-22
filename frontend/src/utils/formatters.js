export const MAX_REQUEST_CHARS = 12000;

export const SAMPLE_REQUESTS = [
  {
    label: "Restaurant website",
    text: "Build a modern website quickly for my restaurant.",
  },
  {
    label: "Fitness app",
    text: "Create an Android fitness app with login, workout tracking, and progress charts. Deliver by 30 June.",
  },
  {
    label: "Online store",
    text: "Build an online store with product pages, cart, and checkout. We will provide product photos.",
  },
  {
    label: "Page count conflict",
    text: "Create a 5-page site with Home, About, Services, Contact, Pricing, and Blog.",
  },
];

export async function copyText(text) {
  if (!navigator.clipboard || typeof navigator.clipboard.writeText !== "function") {
    return {
      ok: false,
      error: "Clipboard access is unavailable in this browser context. Select and copy the text manually.",
    };
  }

  try {
    await navigator.clipboard.writeText(text);
    return { ok: true, error: null };
  } catch {
    return {
      ok: false,
      error: "Clipboard permission was blocked. Please allow clipboard access or copy the text manually.",
    };
  }
}

export function linesToArray(value) {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

export function arrayToLines(items) {
  return Array.isArray(items) ? items.join("\n") : "";
}

export function formatBriefText(brief) {
  const scope = linesToArray(brief.confirmed_scope);
  const constraints = linesToArray(brief.project_constraints);
  const clientResp = linesToArray(brief.client_responsibilities);
  const freelancerResp = linesToArray(brief.freelancer_responsibilities);
  const done = linesToArray(brief.definition_of_done);

  const bulletList = (items, fallback) =>
    items.length > 0 ? items.map((item) => `- ${item}`).join("\n") : `- ${fallback}`;

  return [
    `${brief.project_title || "Project Brief"} (Draft — not client approval)`,
    "",
    "Overview",
    brief.project_overview || "To be confirmed",
    "",
    "Confirmed Scope",
    bulletList(scope, "To be confirmed"),
    "",
    "Project Constraints",
    bulletList(constraints, "To be confirmed"),
    "",
    "Client Responsibilities",
    bulletList(clientResp, "To be confirmed"),
    "",
    "Freelancer / Team Responsibilities",
    bulletList(freelancerResp, "To be confirmed"),
    "",
    "Timeline",
    brief.timeline || "To be confirmed",
    "",
    "Definition of Done",
    bulletList(done, "To be confirmed with the client"),
  ].join("\n");
}

export function formatChecklistText(items) {
  if (!items || items.length === 0) {
    return "Deliverables Checklist\n- No confirmed deliverables yet.";
  }

  return [
    "Deliverables Checklist",
    ...items.map((entry) => {
      const box = entry.completed ? "[x]" : "[ ]";
      const tag = entry.userAdded ? " (Added by user)" : "";
      return `${box} ${entry.item}${tag}`;
    }),
  ].join("\n");
}

export function formatQuestionsText(questions) {
  if (!questions || questions.length === 0) {
    return "Client Questions\n- No clarification questions needed.";
  }

  return [
    "Client Questions",
    ...questions.map(
      (q, index) =>
        `${index + 1}. [${q.priority}] ${q.question}\n   Why it matters: ${q.reason}`
    ),
  ].join("\n");
}

export function formatFullExport({ originalRequest, brief, checklist, questions }) {
  return [
    "BRIEFREADY ANALYSIS EXPORT",
    "",
    "Original Client Request",
    originalRequest,
    "",
    "---",
    "",
    formatBriefText(brief),
    "",
    "---",
    "",
    formatChecklistText(checklist),
    "",
    "---",
    "",
    formatQuestionsText(questions),
  ].join("\n");
}

const PRIORITY_RANK = { High: 0, Medium: 1, Low: 2 };

export function sortQuestionsByPriority(questions) {
  return [...questions].sort((a, b) => {
    const rankA = PRIORITY_RANK[a.priority] ?? 3;
    const rankB = PRIORITY_RANK[b.priority] ?? 3;
    return rankA - rankB;
  });
}

export function createEditableBrief(generatedBrief) {
  return {
    project_title: generatedBrief?.project_title || "To be confirmed",
    project_overview: generatedBrief?.project_overview || "To be confirmed",
    confirmed_scope: arrayToLines(generatedBrief?.confirmed_scope),
    project_constraints: arrayToLines(generatedBrief?.project_constraints),
    client_responsibilities: arrayToLines(generatedBrief?.responsibilities?.client),
    freelancer_responsibilities: arrayToLines(
      generatedBrief?.responsibilities?.freelancer
    ),
    timeline: generatedBrief?.timeline || "To be confirmed",
    definition_of_done: arrayToLines(generatedBrief?.definition_of_done),
  };
}
