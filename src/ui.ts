import { CSSRule } from "./types";
import { getRules, addRule, updateRule, deleteRule } from "./storage";

let panelEl: HTMLElement | null = null;

export function togglePanel(): void {
  if (panelEl) {
    panelEl.remove();
    panelEl = null;
    return;
  }
  panelEl = createPanel();
  document.body.appendChild(panelEl);
}

function createPanel(): HTMLElement {
  const backdrop = el("div", {
    style: `
      position:fixed; inset:0; z-index:2147483647;
      background:rgba(0,0,0,0.5); display:flex;
      align-items:center; justify-content:center;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    `,
  });

  const panel = el("div", {
    style: `
      background:#1e1e2e; color:#cdd6f4; border-radius:12px;
      width:640px; max-height:80vh; display:flex; flex-direction:column;
      box-shadow: 0 25px 50px rgba(0,0,0,0.4);
    `,
  });

  const header = el("div", {
    style: `
      padding:16px 20px; border-bottom:1px solid #313244;
      display:flex; align-items:center; justify-content:space-between;
    `,
    innerHTML: `<span style="font-size:16px;font-weight:600;">TMonkey - Custom CSS</span>`,
  });

  const closeBtn = el("button", {
    textContent: "\u00d7",
    style: `
      background:none; border:none; color:#cdd6f4; font-size:24px;
      cursor:pointer; padding:0 4px; line-height:1;
    `,
  });
  closeBtn.onclick = () => togglePanel();
  header.appendChild(closeBtn);

  const body = el("div", {
    style: "padding:16px 20px; overflow-y:auto; flex:1;",
  });

  renderBody(body);

  panel.append(header, body);
  backdrop.appendChild(panel);
  backdrop.addEventListener("click", (e) => {
    if (e.target === backdrop) togglePanel();
  });

  return backdrop;
}

function renderBody(container: HTMLElement): void {
  container.innerHTML = "";

  // Add new rule form
  const form = el("div", {
    style: "margin-bottom:20px; display:flex; flex-direction:column; gap:8px;",
  });

  const domainInput = el("input", {
    placeholder: `Domain (e.g. github.com) — current: ${location.hostname}`,
    value: location.hostname,
    style: inputStyle(),
  }) as HTMLInputElement;

  const cssInput = el("textarea", {
    placeholder: "body { background: #000 !important; }",
    style: inputStyle() + "min-height:80px; resize:vertical; font-family:monospace; font-size:13px;",
  }) as HTMLTextAreaElement;

  const addBtn = el("button", {
    textContent: "Add Rule",
    style: btnStyle("#a6e3a1", "#1e1e2e"),
  });
  addBtn.onclick = () => {
    const domain = domainInput.value.trim();
    const css = cssInput.value.trim();
    if (!domain || !css) return;
    addRule(domain, css);
    cssInput.value = "";
    renderBody(container);
  };

  form.append(domainInput, cssInput, addBtn);
  container.appendChild(form);

  // Existing rules
  const rules = getRules();
  if (rules.length === 0) {
    container.appendChild(
      el("div", {
        textContent: "No rules yet. Add one above.",
        style: "color:#6c7086; text-align:center; padding:20px;",
      })
    );
    return;
  }

  const list = el("div", { style: "display:flex; flex-direction:column; gap:8px;" });

  for (const rule of rules) {
    list.appendChild(createRuleCard(rule, container));
  }

  container.appendChild(list);
}

function createRuleCard(rule: CSSRule, container: HTMLElement): HTMLElement {
  const card = el("div", {
    style: `
      background:#313244; border-radius:8px; padding:12px;
      opacity:${rule.enabled ? "1" : "0.5"};
    `,
  });

  const top = el("div", {
    style: "display:flex; align-items:center; justify-content:space-between; margin-bottom:8px;",
  });

  const domainLabel = el("span", {
    textContent: rule.domain,
    style: "font-weight:600; font-size:14px;",
  });

  const actions = el("div", { style: "display:flex; gap:6px;" });

  const toggleBtn = el("button", {
    textContent: rule.enabled ? "Disable" : "Enable",
    style: btnStyle(rule.enabled ? "#f9e2af" : "#a6e3a1", "#1e1e2e") + "font-size:12px; padding:4px 10px;",
  });
  toggleBtn.onclick = () => {
    updateRule(rule.id, { enabled: !rule.enabled });
    renderBody(container);
  };

  const delBtn = el("button", {
    textContent: "Delete",
    style: btnStyle("#f38ba8", "#1e1e2e") + "font-size:12px; padding:4px 10px;",
  });
  delBtn.onclick = () => {
    deleteRule(rule.id);
    renderBody(container);
  };

  actions.append(toggleBtn, delBtn);
  top.append(domainLabel, actions);

  const cssPreview = el("pre", {
    textContent: rule.css,
    style: `
      background:#1e1e2e; border-radius:6px; padding:8px;
      margin:0; font-size:12px; overflow-x:auto;
      font-family:monospace; max-height:120px; overflow-y:auto;
      white-space:pre-wrap; word-break:break-all;
    `,
  });

  card.append(top, cssPreview);
  return card;
}

function el(tag: string, props: Record<string, string> = {}): HTMLElement {
  const element = document.createElement(tag);
  for (const [key, val] of Object.entries(props)) {
    if (key === "style") {
      element.setAttribute("style", val);
    } else if (key === "innerHTML") {
      element.innerHTML = val;
    } else {
      (element as any)[key] = val;
    }
  }
  return element;
}

function inputStyle(): string {
  return `
    background:#313244; border:1px solid #45475a; border-radius:6px;
    color:#cdd6f4; padding:8px 12px; font-size:14px; outline:none;
    width:100%; box-sizing:border-box;
  `;
}

function btnStyle(bg: string, fg: string): string {
  return `
    background:${bg}; color:${fg}; border:none; border-radius:6px;
    padding:8px 16px; font-size:14px; font-weight:600; cursor:pointer;
  `;
}
