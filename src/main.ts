import { getRulesForDomain } from "./storage";
import { togglePanel } from "./ui";

declare function GM_registerMenuCommand(caption: string, onClick: () => void): void;

// Apply matching CSS rules as early as possible
function applyCSS(): void {
  const rules = getRulesForDomain(location.hostname);
  for (const rule of rules) {
    const style = document.createElement("style");
    style.textContent = rule.css;
    style.dataset.tmonkeyId = rule.id;
    (document.head || document.documentElement).appendChild(style);
  }
}

applyCSS();

// Register menu command to open settings panel
GM_registerMenuCommand("TMonkey Settings", () => {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", togglePanel);
  } else {
    togglePanel();
  }
});
