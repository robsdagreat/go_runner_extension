// content.js — injected into every page
// Detects Go code blocks and injects ▶ Run buttons

const extApi = globalThis.chrome || globalThis.browser;

const GO_PATTERNS = [
  /package\s+main/,
  /func\s+main\s*\(\s*\)/,
  /fmt\.Print/,
  /import\s+["'`]fmt["'`]/,
  /\bfunc\b.*\{[\s\S]*\}/,
];

const MIN_CONFIDENCE = 2; // require 2+ pattern matches

function isGoCode(text) {
  const matches = GO_PATTERNS.filter((p) => p.test(text)).length;
  return matches >= MIN_CONFIDENCE;
}

function injectRunButton(block) {
  if (block.dataset.gorunnerInjected) return;
  block.dataset.gorunnerInjected = "true";

  const code = block.innerText || block.textContent;
  if (!isGoCode(code)) return;

  const btn = document.createElement("button");
  btn.className = "gorunner-run-btn";
  btn.innerHTML = `<span class="gorunner-icon">▶</span> Run in GoRunner`;
  btn.title = "Run this Go snippet";

  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    extApi.runtime.sendMessage({ type: "RUN_SNIPPET", code });
  });

  // Wrap block in relative container if needed
  const parent = block.parentElement;
  if (parent && getComputedStyle(parent).position === "static") {
    parent.style.position = "relative";
  }

  block.style.paddingTop = "2.2rem";
  block.insertAdjacentElement("beforebegin", btn);
  btn.style.position = "absolute";
  btn.style.top = "8px";
  btn.style.right = "8px";
}

function scanPage() {
  const blocks = document.querySelectorAll("pre code, pre, code.language-go, .highlight-go");
  blocks.forEach(injectRunButton);
}

// Initial scan
scanPage();

// Watch for dynamic content (SPAs, GitHub navigation)
const observer = new MutationObserver(() => scanPage());
observer.observe(document.body, { childList: true, subtree: true });

// Firefox sidebar toggle fallback
extApi.runtime.onMessage.addListener((msg) => {
  if (msg.type === "TOGGLE_SIDEBAR") {
    // Placeholder for Firefox behavior. Could inject overlay UI in the future.
  }
});
