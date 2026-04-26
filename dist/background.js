// background.js — Service Worker
// Opens the side panel when the extension icon is clicked

const extApi = globalThis.chrome || globalThis.browser;

extApi.action.onClicked.addListener(async (tab) => {
  if (extApi.sidePanel) {
    // Chrome 114+
    await extApi.sidePanel.open({ tabId: tab.id });
  } else {
    // Firefox fallback — notify active tab (placeholder behavior)
    extApi.tabs.sendMessage(tab.id, { type: "TOGGLE_SIDEBAR" });
  }
});

// Listen for messages from content script (snippet "Run" button clicks)
extApi.runtime.onMessage.addListener((message) => {
  if (message.type === "RUN_SNIPPET") {
    // Forward snippet code to sidebar
    extApi.runtime.sendMessage({ type: "LOAD_SNIPPET", code: message.code });
  }
});
