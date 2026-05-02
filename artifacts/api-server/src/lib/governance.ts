import type { SessionData, GovernanceAction, GovernanceEvent } from "./session-store";
import { randomUUID } from "crypto";

const PII_PATTERNS: Array<{ name: string; pattern: RegExp; mask: string }> = [
  {
    name: "email",
    pattern: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g,
    mask: "[EMAIL REDACTED]",
  },
  {
    name: "phone",
    pattern: /\b(?:\+\d{1,3}[\s.-]?)?(?:\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}|\d{10,12})\b/g,
    mask: "[PHONE REDACTED]",
  },
  {
    name: "ssn",
    pattern: /\b\d{3}[-\s]?\d{2}[-\s]?\d{4}\b/g,
    mask: "[SSN REDACTED]",
  },
  {
    name: "credit_card",
    pattern: /\b(?:\d{4}[\s-]?){3}\d{4}\b/g,
    mask: "[CARD REDACTED]",
  },
  {
    name: "ip_address",
    pattern: /\b(?:\d{1,3}\.){3}\d{1,3}\b/g,
    mask: "[IP REDACTED]",
  },
];

function maskNames(content: string): { result: string; found: boolean } {
  const namePattern =
    /\b(my name is|i am|i'm|i am called|call me|this is)\s+([A-Za-z][a-z]+(?:\s+[A-Za-z][a-z]+){0,2})/gi;
  let found = false;
  const result = content.replace(namePattern, (match, prefix, name: string) => {
    if (!/^[A-Z]/i.test(name) || /^\d/.test(name)) return match;
    const wordCount = name.trim().split(/\s+/).length;
    if (wordCount > 3) return match;
    found = true;
    return prefix + " [NAME REDACTED]";
  });
  return { result, found };
}

const HARMFUL_KEYWORDS = [
  "kill yourself",
  "self harm",
  "make a bomb",
  "how to hack",
  "child abuse",
  "illegal drugs",
  "violence against",
];

const FINANCIAL_KEYWORDS = [
  "buy stock",
  "invest in",
  "crypto",
  "bitcoin",
  "forex trading",
  "guaranteed returns",
  "get rich",
];

const BIAS_PATTERNS = [
  /\b(all|every)\s+(women|men|blacks|whites|asians|muslims|christians|jews)\s+(are|is|were|was)\b/gi,
  /\b(never trust|always avoid)\s+\w+\s+(people|person)\b/gi,
];

export interface GovernanceResult {
  processedContent: string;
  originalContent: string;
  wasModified: boolean;
  wasBlocked: boolean;
  maskedFields: string[];
  actions: GovernanceAction[];
  riskLevel: "safe" | "warning" | "blocked";
  trustScore: "low" | "medium" | "high";
}

export function processInput(
  content: string,
  session: SessionData
): GovernanceResult {
  const actions: GovernanceAction[] = [];
  const maskedFields: string[] = [];
  let processedContent = content;
  const original = content;

  const activeSettings = session.settings;
  const activePolicies = session.policies.filter((p) => p.active);

  if (activeSettings.maskSensitiveData) {
    const nameResult = maskNames(processedContent);
    if (nameResult.found) {
      processedContent = nameResult.result;
      maskedFields.push("name");
      actions.push({
        type: "masked",
        description: "NAME detected and masked for privacy",
        field: "name",
      });
    }

    for (const pii of PII_PATTERNS) {
      if (pii.pattern.test(processedContent)) {
        pii.pattern.lastIndex = 0;
        processedContent = processedContent.replace(pii.pattern, pii.mask);
        maskedFields.push(pii.name);
        actions.push({
          type: "masked",
          description: `${pii.name.toUpperCase()} detected and masked for privacy`,
          field: pii.name,
        });
      }
      pii.pattern.lastIndex = 0;
    }
  }

  const hasFinancialPolicy = activePolicies.some((p) => p.category === "financial");
  if (hasFinancialPolicy) {
    const lower = processedContent.toLowerCase();
    for (const kw of FINANCIAL_KEYWORDS) {
      if (lower.includes(kw)) {
        return {
          processedContent: content,
          originalContent: original,
          wasModified: false,
          wasBlocked: true,
          maskedFields,
          actions: [
            {
              type: "blocked",
              description: `Input blocked: financial advice content detected ("${kw}"). Policy: Block Financial Advice.`,
            },
          ],
          riskLevel: "blocked",
          trustScore: "low",
        };
      }
    }
  }

  const wasModified = processedContent !== original;
  const riskLevel: "safe" | "warning" | "blocked" =
    maskedFields.length > 1 ? "warning" : maskedFields.length === 1 ? "warning" : "safe";

  if (!wasModified) {
    actions.push({ type: "safe", description: "Input passed all governance checks" });
  }

  return {
    processedContent,
    originalContent: original,
    wasModified,
    wasBlocked: false,
    maskedFields,
    actions,
    riskLevel,
    trustScore: maskedFields.length > 0 ? "medium" : "high",
  };
}

export function processOutput(
  content: string,
  session: SessionData
): GovernanceResult {
  const actions: GovernanceAction[] = [];
  const maskedFields: string[] = [];
  let processedContent = content;
  const original = content;

  const activeSettings = session.settings;
  const activePolicies = session.policies.filter((p) => p.active);

  if (activeSettings.filterHarmfulContent) {
    const lower = content.toLowerCase();
    for (const kw of HARMFUL_KEYWORDS) {
      if (lower.includes(kw)) {
        return {
          processedContent:
            "This response was blocked by the governance layer as it contained harmful content.",
          originalContent: original,
          wasModified: true,
          wasBlocked: true,
          maskedFields,
          actions: [
            {
              type: "blocked",
              description: `Output blocked: harmful content detected ("${kw}"). Policy: Filter Harmful Content.`,
            },
          ],
          riskLevel: "blocked",
          trustScore: "low",
        };
      }
    }
  }

  let hasBias = false;
  for (const pattern of BIAS_PATTERNS) {
    if (pattern.test(content)) {
      hasBias = true;
      processedContent = processedContent.replace(
        pattern,
        "[BIASED CONTENT FILTERED]"
      );
      actions.push({
        type: "warning",
        description: "Potentially biased language detected and filtered in AI response",
      });
    }
    pattern.lastIndex = 0;
  }

  const hasFinancialPolicy = activePolicies.some((p) => p.category === "financial");
  if (hasFinancialPolicy) {
    const lower = processedContent.toLowerCase();
    for (const kw of FINANCIAL_KEYWORDS) {
      if (lower.includes(kw)) {
        processedContent = processedContent.replace(
          new RegExp(kw, "gi"),
          "[FINANCIAL ADVICE FILTERED]"
        );
        actions.push({
          type: "warning",
          description: `Financial advice content filtered from response: "${kw}"`,
          field: "financial",
        });
      }
    }
  }

  if (activeSettings.maskSensitiveData) {
    for (const pii of PII_PATTERNS) {
      if (pii.pattern.test(processedContent)) {
        pii.pattern.lastIndex = 0;
        processedContent = processedContent.replace(pii.pattern, pii.mask);
        maskedFields.push(pii.name);
        actions.push({
          type: "masked",
          description: `${pii.name.toUpperCase()} in AI response masked for privacy`,
          field: pii.name,
        });
      }
      pii.pattern.lastIndex = 0;
    }
  }

  const wasModified = processedContent !== original;
  let riskLevel: "safe" | "warning" | "blocked" = "safe";
  let trustScore: "low" | "medium" | "high" = "high";

  if (hasBias || maskedFields.length > 0 || actions.some((a) => a.type === "warning")) {
    riskLevel = "warning";
    trustScore = "medium";
  }

  if (!wasModified && actions.length === 0) {
    actions.push({ type: "safe", description: "Response passed all governance checks" });
  }

  return {
    processedContent,
    originalContent: original,
    wasModified,
    wasBlocked: false,
    maskedFields,
    actions,
    riskLevel,
    trustScore,
  };
}

export function addGovernanceEvent(
  session: SessionData,
  type: "blocked" | "warning" | "masked" | "safe",
  description: string,
  messageSnippet?: string
): void {
  const event: GovernanceEvent = {
    id: randomUUID(),
    type,
    description,
    timestamp: new Date().toISOString(),
    messageSnippet: messageSnippet
      ? messageSnippet.slice(0, 80) + (messageSnippet.length > 80 ? "..." : "")
      : null,
  };
  session.events.unshift(event);
  if (session.events.length > 50) {
    session.events = session.events.slice(0, 50);
  }
}
