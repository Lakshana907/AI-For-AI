import { randomUUID } from "crypto";

export interface GovernanceAction {
  type: "masked" | "blocked" | "warning" | "safe";
  description: string;
  field?: string | null;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  originalContent?: string | null;
  timestamp: string;
  trustScore: "low" | "medium" | "high";
  riskLevel: "safe" | "warning" | "blocked";
  explanation?: string | null;
  governanceActions: GovernanceAction[];
}

export interface Policy {
  id: string;
  title: string;
  description: string;
  category: "privacy" | "content" | "data" | "financial" | "custom";
  active: boolean;
  createdAt: string;
}

export interface SessionSettings {
  privacyMode: boolean;
  zeroDataRetention: boolean;
  maskSensitiveData: boolean;
  filterHarmfulContent: boolean;
  language: "en" | "hi";
}

export interface GovernanceEvent {
  id: string;
  type: "blocked" | "warning" | "masked" | "safe";
  description: string;
  timestamp: string;
  messageSnippet?: string | null;
}

export interface SessionData {
  messages: ChatMessage[];
  policies: Policy[];
  settings: SessionSettings;
  events: GovernanceEvent[];
  sessionStart: Date;
  stats: {
    totalMessages: number;
    protectedInputs: number;
    riskyResponsesBlocked: number;
    warningsIssued: number;
    safeResponses: number;
  };
}

const DEFAULT_POLICIES: Policy[] = [
  {
    id: randomUUID(),
    title: "Do Not Store My Data",
    description: "Prevents any permanent storage of conversation data",
    category: "privacy",
    active: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: randomUUID(),
    title: "Block Financial Advice",
    description: "Blocks AI responses containing specific financial investment advice",
    category: "financial",
    active: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: randomUUID(),
    title: "Mask Personal Information",
    description: "Automatically masks names, emails, phone numbers in messages",
    category: "privacy",
    active: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: randomUUID(),
    title: "Filter Harmful Content",
    description: "Blocks responses that contain harmful, violent, or inappropriate content",
    category: "content",
    active: true,
    createdAt: new Date().toISOString(),
  },
];

const DEFAULT_SETTINGS: SessionSettings = {
  privacyMode: true,
  zeroDataRetention: false,
  maskSensitiveData: true,
  filterHarmfulContent: true,
  language: "en",
};

const sessions = new Map<string, SessionData>();

function createSession(): SessionData {
  return {
    messages: [],
    policies: DEFAULT_POLICIES.map((p) => ({ ...p, id: randomUUID(), createdAt: new Date().toISOString() })),
    settings: { ...DEFAULT_SETTINGS },
    events: [],
    sessionStart: new Date(),
    stats: {
      totalMessages: 0,
      protectedInputs: 0,
      riskyResponsesBlocked: 0,
      warningsIssued: 0,
      safeResponses: 0,
    },
  };
}

export function getSession(sessionId: string): SessionData {
  if (!sessions.has(sessionId)) {
    sessions.set(sessionId, createSession());
  }
  return sessions.get(sessionId)!;
}

export function clearSession(sessionId: string): void {
  sessions.set(sessionId, createSession());
}

export function getOrCreateSessionId(cookieHeader: string | undefined): string {
  if (cookieHeader) {
    const match = cookieHeader.match(/gov_session=([^;]+)/);
    if (match) return match[1];
  }
  return randomUUID();
}
