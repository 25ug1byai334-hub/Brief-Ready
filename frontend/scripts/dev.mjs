import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const frontendDir = path.resolve(__dirname, "..");
const backendDir = path.resolve(frontendDir, "..", "backend");
const isWin = process.platform === "win32";

const BACKEND_HOST = "127.0.0.1";
const BACKEND_PORT = 8000;
const HEALTH_URL = `http://${BACKEND_HOST}:${BACKEND_PORT}/health`;

function checkHealth() {
  return new Promise((resolve) => {
    const req = http.get(HEALTH_URL, { timeout: 1000 }, (res) => {
      res.resume();
      resolve(res.statusCode === 200);
    });
    req.on("error", () => resolve(false));
    req.on("timeout", () => {
      req.destroy();
      resolve(false);
    });
  });
}

function canRunUvicorn(pythonCmd) {
  const result = spawnSync(pythonCmd, ["-c", "import uvicorn, fastapi"], {
    stdio: "ignore",
    timeout: 5000,
    windowsHide: true,
  });
  return result.status === 0;
}

function findPython() {
  const candidates = [];

  if (process.env.PYTHON) {
    candidates.push(process.env.PYTHON);
  }

  const venvPython = isWin
    ? path.join(backendDir, ".venv", "Scripts", "python.exe")
    : path.join(backendDir, ".venv", "bin", "python");
  if (fs.existsSync(venvPython)) {
    candidates.push(venvPython);
  }

  if (isWin) {
    const anacondaPaths = [
      "C:\\ProgramData\\anaconda3\\python.exe",
      "C:\\ProgramData\\miniconda3\\python.exe",
      path.join(process.env.USERPROFILE || "", "anaconda3", "python.exe"),
      path.join(process.env.USERPROFILE || "", "miniconda3", "python.exe"),
    ];
    for (const candidate of anacondaPaths) {
      if (candidate && fs.existsSync(candidate)) {
        candidates.push(candidate);
      }
    }
    candidates.push("python", "py");
  } else {
    candidates.push("python3", "python");
  }

  for (const cmd of candidates) {
    if (canRunUvicorn(cmd)) {
      return cmd;
    }
  }

  return null;
}

function killTree(child) {
  if (!child || !child.pid || child.killed) return;
  if (isWin) {
    spawnSync("taskkill", ["/pid", String(child.pid), "/T", "/F"], {
      stdio: "ignore",
      windowsHide: true,
    });
  } else {
    try {
      process.kill(-child.pid, "SIGTERM");
    } catch {
      try {
        child.kill("SIGTERM");
      } catch {
        // Process already exited.
      }
    }
  }
}

async function waitForBackend(timeoutMs = 8000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (await checkHealth()) {
      return true;
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  return false;
}

function prefixLines(stream, label, target) {
  let buffer = "";
  stream.on("data", (chunk) => {
    buffer += chunk.toString();
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop() ?? "";
    for (const line of lines) {
      if (line.length > 0) {
        target.write(`[${label}] ${line}\n`);
      }
    }
  });
  stream.on("end", () => {
    if (buffer.length > 0) {
      target.write(`[${label}] ${buffer}\n`);
    }
  });
}

async function main() {
  let backendProc = null;
  let frontendProc = null;
  let shuttingDown = false;

  const shutdown = (exitCode = 0) => {
    if (shuttingDown) return;
    shuttingDown = true;
    if (frontendProc) killTree(frontendProc);
    if (backendProc) killTree(backendProc);
    process.exit(exitCode);
  };

  process.on("SIGINT", () => shutdown(0));
  process.on("SIGTERM", () => shutdown(0));

  const alreadyRunning = await checkHealth();

  if (alreadyRunning) {
    console.log(`[backend] Already running at http://${BACKEND_HOST}:${BACKEND_PORT}`);
  } else {
    const pythonCmd = findPython();
    if (!pythonCmd) {
      console.error(
        "[backend] Could not find a Python installation with fastapi and uvicorn installed."
      );
      console.error(
        "[backend] Install dependencies in backend/ or set the PYTHON environment variable."
      );
      process.exit(1);
    }

    console.log(`[backend] Starting FastAPI automatically using ${pythonCmd}`);
    backendProc = spawn(
      pythonCmd,
      ["-m", "uvicorn", "app.main:app", "--reload", "--port", String(BACKEND_PORT)],
      {
        cwd: backendDir,
        stdio: ["ignore", "pipe", "pipe"],
        detached: !isWin,
        windowsHide: true,
      }
    );

    prefixLines(backendProc.stdout, "backend", process.stdout);
    prefixLines(backendProc.stderr, "backend", process.stderr);

    backendProc.on("exit", (code) => {
      if (!shuttingDown) {
        console.error(`[backend] Exited unexpectedly (code ${code ?? "unknown"}).`);
      }
    });

    const ready = await waitForBackend();
    if (ready) {
      console.log(`[backend] Ready at http://${BACKEND_HOST}:${BACKEND_PORT}`);
    } else {
      console.warn(
        `[backend] Still starting; Vite will launch now and connect once port ${BACKEND_PORT} responds.`
      );
    }
  }

  const viteBin = path.join(frontendDir, "node_modules", "vite", "bin", "vite.js");
  if (!fs.existsSync(viteBin)) {
    console.error("[frontend] Vite is not installed. Run 'npm install' in frontend/ first.");
    shutdown(1);
    return;
  }

  console.log("[frontend] Starting Vite dev server...");
  frontendProc = spawn(process.execPath, [viteBin, ...process.argv.slice(2)], {
    cwd: frontendDir,
    stdio: "inherit",
    detached: !isWin,
  });

  frontendProc.on("exit", (code) => {
    shutdown(code ?? 0);
  });
}

main();
