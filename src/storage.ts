import { CSSRule } from "./types";

declare function GM_getValue<T>(key: string, defaultValue: T): T;
declare function GM_setValue(key: string, value: unknown): void;

const STORAGE_KEY = "tmonkey_rules";

export function getRules(): CSSRule[] {
  return GM_getValue<CSSRule[]>(STORAGE_KEY, []);
}

export function saveRules(rules: CSSRule[]): void {
  GM_setValue(STORAGE_KEY, rules);
}

export function addRule(domain: string, css: string): CSSRule {
  const rules = getRules();
  const rule: CSSRule = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    domain,
    css,
    enabled: true,
  };
  rules.push(rule);
  saveRules(rules);
  return rule;
}

export function updateRule(id: string, updates: Partial<Omit<CSSRule, "id">>): void {
  const rules = getRules();
  const idx = rules.findIndex((r) => r.id === id);
  if (idx !== -1) {
    rules[idx] = { ...rules[idx], ...updates };
    saveRules(rules);
  }
}

export function deleteRule(id: string): void {
  const rules = getRules().filter((r) => r.id !== id);
  saveRules(rules);
}

export function getRulesForDomain(hostname: string): CSSRule[] {
  return getRules().filter(
    (r) => r.enabled && (hostname === r.domain || hostname.endsWith("." + r.domain))
  );
}
