// sidebar.js — Main sidebar controller

import { runGoCode } from "./api.js";

// ── Default starter code ──
const STARTER_CODE = `package main

import "fmt"

func main() {
\tfmt.Println("Hello, GoRunner! 🚀")
}`;

// ── State ──
let editor = null;
let history = [];
let isRunning = false;
const extApi = globalThis.chrome || globalThis.browser;

// ── DOM refs ──
const btnRun = document.getElementById("btn-run");
const btnNew = document.getElementById("btn-new");
const btnClearHistory = document.getElementById("btn-clear-history");
const btnCopyOutput = document.getElementById("btn-copy-output");
const outputDisplay = document.getElementById("output-display");
const execMeta = document.getElementById("exec-meta");
const historyList = document.getElementById("history-list");
const historyCount = document.getElementById("history-count");

// ── Init editor (textarea fallback for MV3-safe dist build) ──
function initEditor() {
  const textarea = document.getElementById("code-editor");
  textarea.value = STARTER_CODE;

  textarea.addEventListener("keydown", (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
      event.preventDefault();
      handleRun();
      return;
    }

    if (event.key === "Tab") {
      event.preventDefault();
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      textarea.value =
        textarea.value.substring(0, start) +
        "\t" +
        textarea.value.substring(end);
      textarea.selectionStart = textarea.selectionEnd = start + 1;
    }
  });

  editor = {
    getValue: () => textarea.value,
    setValue: (value) => {
      textarea.value = value;
      textarea.focus();
    },
  };
}

// ── Run handler ──
async function handleRun() {
  if (isRunning || !editor) return;

  const code = editor.getValue().trim();
  if (!code) return;

  setRunning(true);
  renderOutput(null); // show loading state

  const result = await runGoCode(code);

  setRunning(false);
  renderOutput(result, code);
  addToHistory(code, result);
}

function setRunning(running) {
  isRunning = running;
  btnRun.classList.toggle("loading", running);
  btnRun.querySelector(".run-text").textContent = running ? "Running…" : "Run";
  btnRun.disabled = running;
}

// ── Output renderer ──
function renderOutput(result) {
  if (!result) {
    outputDisplay.innerHTML = `
      <div class="output-placeholder">
        <span class="ph-icon" style="animation: pulse 1s infinite">⚡</span>
        <span>Running…</span>
      </div>`;
    execMeta.textContent = "";
    return;
  }

  execMeta.textContent = `${result.duration}s`;
  execMeta.className = `exec-meta ${result.success ? "success" : "error"}`;

  let html = "";

  if (result.stdout) {
    html += `<div><span class="output-section-label label-stdout">stdout</span><div class="output-stdout">${escapeHtml(result.stdout)}</div></div>`;
  }
  if (result.stderr) {
    html += `<div><span class="output-section-label label-stderr">stderr</span><div class="output-stderr">${escapeHtml(result.stderr)}</div></div>`;
  }
  if (!result.stdout && !result.stderr) {
    html = `<div class="output-stdout" style="color:var(--text-dim)">(no output)</div>`;
  }

  outputDisplay.innerHTML = html;
}

// ── History ──
function addToHistory(code, result) {
  const entry = {
    id: Date.now(),
    code,
    result,
    timestamp: new Date(),
  };

  history.unshift(entry);
  if (history.length > 20) history.pop();

  saveHistory();
  renderHistory();
}

function renderHistory() {
  historyCount.textContent = history.length;
  historyList.innerHTML = "";

  if (history.length === 0) {
    historyList.innerHTML = `<li style="padding:10px 14px;color:var(--text-dim);font-size:11px">No snippets yet</li>`;
    return;
  }

  history.forEach((entry) => {
    const li = document.createElement("li");
    li.className = "history-item";

    const preview = entry.code
      .split("\n")
      .find((l) => l.trim() && !l.startsWith("//") && !l.startsWith("package"))
      ?.trim() || entry.code.split("\n")[0];

    const timeStr = formatTime(entry.timestamp);

    li.innerHTML = `
      <span class="history-status ${entry.result.success ? "status-ok" : "status-err"}"></span>
      <span class="history-preview">${escapeHtml(preview)}</span>
      <span class="history-time">${timeStr}</span>
    `;

    li.addEventListener("click", () => {
      editor?.setValue(entry.code);
      renderOutput(entry.result);
    });

    historyList.appendChild(li);
  });
}

function saveHistory() {
  try {
    extApi?.storage?.local?.set({
      gorunner_history: history.map((e) => ({
        ...e,
        timestamp: e.timestamp.toISOString(),
      })),
    });
  } catch (e) {}
}

function loadHistory() {
  try {
    extApi?.storage?.local?.get("gorunner_history", (data) => {
      if (data.gorunner_history) {
        history = data.gorunner_history.map((e) => ({
          ...e,
          timestamp: new Date(e.timestamp),
        }));
        renderHistory();
      }
    });
  } catch (e) {}
}

// ── Helpers ──
function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function formatTime(date) {
  const now = new Date();
  const diff = Math.floor((now - date) / 1000);
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

// ── Event listeners ──
btnRun.addEventListener("click", handleRun);

btnNew.addEventListener("click", () => {
  editor?.setValue(STARTER_CODE);
  outputDisplay.innerHTML = `<div class="output-placeholder"><span class="ph-icon">⚡</span><span>Hit <strong>Run</strong> to execute your Go code</span></div>`;
  execMeta.textContent = "";
});

btnClearHistory.addEventListener("click", () => {
  history = [];
  saveHistory();
  renderHistory();
});

btnCopyOutput.addEventListener("click", () => {
  const text = outputDisplay.innerText;
  navigator.clipboard.writeText(text).then(() => {
    btnCopyOutput.textContent = "✓";
    setTimeout(() => (btnCopyOutput.textContent = "⎘"), 1500);
  });
});

// Listen for snippets sent from content script
extApi?.runtime?.onMessage?.addListener((msg) => {
  if (msg.type === "LOAD_SNIPPET" && msg.code) {
    editor?.setValue(msg.code);
    handleRun();
  }
});

// ── Boot ──
initEditor();
loadHistory();
renderHistory();
