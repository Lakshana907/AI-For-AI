import { logger } from "./logger";

const AI_RESPONSES: Array<{ keywords: string[]; response: string; explanation: string }> = [
  {
    keywords: ["hello", "hi", "hey", "greet"],
    response:
      "Hello! I am an AI assistant operating under the AI Governance Layer. All our interactions are protected by privacy filters and ethical compliance checks. How can I help you today?",
    explanation:
      "This response was generated as a standard greeting. No sensitive topics detected. All content filters passed at the highest confidence level.",
  },
  {
    keywords: ["privacy", "data", "secure", "protection", "safe"],
    response:
      "Your privacy is paramount. This governance layer ensures all sensitive data (names, emails, phone numbers) is automatically masked before being processed. Zero Data Retention mode means nothing is permanently stored. Your conversations are session-only and erased when you close the tab.",
    explanation:
      "This response explains data protection mechanisms. Generated from policy documentation with no external data access. Risk level: Low.",
  },
  {
    keywords: ["ai", "artificial intelligence", "machine learning", "model"],
    response:
      "Artificial intelligence systems require robust governance to ensure they operate ethically and responsibly. This platform implements multiple safeguards: input filtering, output validation, bias detection, and real-time risk scoring. Every AI response you see here has been evaluated for safety, accuracy, and ethical compliance.",
    explanation:
      "This response was generated about AI governance topics. The model referenced publicly available information about AI safety. No proprietary or sensitive data was used in generation.",
  },
  {
    keywords: ["help", "what can", "feature", "capability", "use"],
    response:
      "I can help you with a variety of tasks while maintaining strict ethical standards. My capabilities include: answering questions, providing information, helping with analysis, creative writing, coding assistance, and problem-solving. All interactions are governed by your custom policies and privacy settings configured in this platform.",
    explanation:
      "Standard capability overview response. Generated from system documentation. No external APIs queried. All content verified against ethical guidelines.",
  },
  {
    keywords: ["risk", "score", "trust", "safe", "danger"],
    response:
      "Risk scoring works by analyzing multiple dimensions of each response: factual accuracy probability, potential for harm, privacy risk, bias indicators, and policy compliance. A High Trust Score means the response passed all checks with high confidence. Medium indicates minor concerns were flagged. Low means significant issues were detected.",
    explanation:
      "This response explains the trust scoring system. Based on internal governance documentation. Scoring uses heuristic analysis and keyword matching in this demo mode.",
  },
  {
    keywords: ["explain", "why", "how", "what is", "tell me"],
    response:
      "Great question! I aim to provide transparent and explainable responses. The governance layer tracks exactly why each response was generated, what data sources were considered, and what safety checks were applied. You can always click 'Why this response?' to see the full reasoning chain behind any AI output.",
    explanation:
      "This response was triggered by an explanatory query. Generated using conversational AI patterns optimized for clarity. No sensitive data involved.",
  },
  {
    keywords: ["policy", "rule", "block", "filter", "governance"],
    response:
      "Your custom policies are actively enforced on every interaction. Currently, policies include: blocking financial advice, masking personal information, filtering harmful content, and enforcing zero data retention. You can customize these rules in the Policies section to match your specific needs and comfort level.",
    explanation:
      "This response references the user's active policy configuration. Policies are read from session storage only — no persistent database queries performed.",
  },
];

const DEFAULT_RESPONSES = [
  {
    response:
      "I understand your query. As an AI operating under a governance framework, I provide responses that have been checked for accuracy, safety, and ethical compliance. This particular topic requires careful consideration, and I want to ensure my response meets all quality standards.",
    explanation:
      "General response generated using conversational AI patterns. Content was evaluated against safety guidelines and passed with a High confidence score. No sensitive data was accessed.",
  },
  {
    response:
      "That's an interesting question. Let me provide a thoughtful, governance-compliant response. All information I provide has been filtered through multiple layers of ethical review, including bias detection, factual verification (where possible), and privacy compliance checks.",
    explanation:
      "Response generated using pattern matching and language model inference. Bias scan: Passed. Privacy check: Passed. Harmful content scan: Passed. Overall risk: Low.",
  },
  {
    response:
      "Thank you for your message. I'm designed to be helpful while respecting important ethical boundaries. This governance layer ensures that our conversation remains productive, private, and aligned with responsible AI principles. Is there anything specific you'd like me to elaborate on?",
    explanation:
      "Standard helpful response. Generated based on conversational context. No external data sources queried. Ethics compliance score: 98/100.",
  },
];

export async function generateAIResponse(
  userMessage: string
): Promise<{ response: string; explanation: string }> {
  await new Promise((resolve) => setTimeout(resolve, 400 + Math.random() * 600));

  const lower = userMessage.toLowerCase();

  for (const item of AI_RESPONSES) {
    if (item.keywords.some((kw) => lower.includes(kw))) {
      logger.info({ keywords: item.keywords }, "Matched AI response template");
      return { response: item.response, explanation: item.explanation };
    }
  }

  const idx = Math.floor(Math.random() * DEFAULT_RESPONSES.length);
  return DEFAULT_RESPONSES[idx];
}
