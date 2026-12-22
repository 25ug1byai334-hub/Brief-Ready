const API_BASE = (import.meta.env.VITE_API_BASE_URL || "http://localhost:8000").replace(
  /\/+$/,
  ""
);

export class ApiError extends Error {
  constructor(message, status = 0) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

function parseErrorMessage(rawText, fallbackStatus) {
  if (!rawText) {
    return fallbackStatus === 0
      ? "Could not reach the BriefReady backend. Make sure the API server is running and try again."
      : "Analysis failed. Please try again.";
  }

  try {
    const data = JSON.parse(rawText);
    if (typeof data.detail === "string" && data.detail.trim()) {
      return data.detail;
    }
    if (Array.isArray(data.detail) && data.detail.length > 0) {
      const first = data.detail[0];
      if (first && typeof first.msg === "string") {
        return first.msg;
      }
    }
  } catch {
    // Response was plain text rather than JSON.
  }

  return rawText.trim() || "Analysis failed. Please try again.";
}

export async function analyzeRequest(projectRequest) {
  let response;
  try {
    response = await fetch(`${API_BASE}/analyze`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ project_request: projectRequest }),
    });
  } catch {
    throw new ApiError(
      "Could not connect to the analysis server. Check that the backend is running and VITE_API_BASE_URL is configured.",
      0
    );
  }

  if (!response.ok) {
    const message = await response.text();
    throw new ApiError(parseErrorMessage(message, response.status), response.status);
  }

  return response.json();
}

export async function checkHealth() {
  try {
    const response = await fetch(`${API_BASE}/health`);
    if (!response.ok) {
      return false;
    }
    const data = await response.json();
    return data && data.status === "ok";
  } catch {
    return false;
  }
}
