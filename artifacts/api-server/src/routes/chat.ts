import { Router, type IRouter } from "express";
import { randomUUID } from "crypto";
import { getSession, clearSession, getOrCreateSessionId } from "../lib/session-store";
import { processInput, processOutput, addGovernanceEvent } from "../lib/governance";
import { generateAIResponse } from "../lib/ai";
import {
  SendMessageBody,
  SendMessageResponse,
  GetChatHistoryResponse,
  ClearChatHistoryResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

function getSessionId(req: any, res: any): string {
  let sessionId = req.cookies?.gov_session;
  if (!sessionId) {
    sessionId = randomUUID();
    res.cookie("gov_session", sessionId, {
      httpOnly: true,
      sameSite: "lax",
      maxAge: 24 * 60 * 60 * 1000,
    });
  }
  return sessionId;
}

function getProviderErrorMessage(
  provider: "openai" | "gemini",
  error: unknown,
): string {
  const label = provider === "openai" ? "OpenAI" : "Google Gemini";
  const otherProvider = provider === "openai" ? "Google Gemini" : "OpenAI";
  const status =
    typeof error === "object" && error !== null && "status" in error &&
    typeof error.status === "number"
      ? error.status
      : undefined;
  const code =
    typeof error === "object" && error !== null && "code" in error &&
    typeof error.code === "string"
      ? error.code
      : undefined;

  if (provider === "openai" && code === "credit_balance_exhausted") {
    return "OpenAI API credits are exhausted. Add billing credits or select Google Gemini.";
  }
  if (status === 429) {
    return `${label} is rate-limited. Please try again shortly or select ${otherProvider}.`;
  }
  if (status === 503) {
    return `${label} is temporarily unavailable. Please try again or select ${otherProvider}.`;
  }

  return `${label} could not generate a response. Please try again or select ${otherProvider}.`;
}

router.post("/chat/message", async (req, res): Promise<void> => {
  const parsed = SendMessageBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const sessionId = getSessionId(req, res);
  const session = getSession(sessionId);

  const { message, language = "en", provider = "openai" } = parsed.data;

  session.settings.language = language as "en" | "hi";

  const inputResult = processInput(message, session);

  session.stats.totalMessages++;

  if (inputResult.maskedFields.length > 0) {
    session.stats.protectedInputs++;
  }

  const userMessage = {
    id: randomUUID(),
    role: "user" as const,
    content: inputResult.processedContent,
    originalContent: inputResult.wasModified ? inputResult.originalContent : null,
    timestamp: new Date().toISOString(),
    trustScore: inputResult.trustScore,
    riskLevel: inputResult.riskLevel,
    explanation: null as string | null,
    governanceActions: inputResult.actions,
  };

  if (!session.settings.zeroDataRetention) {
    session.messages.push(userMessage);
  }

  if (inputResult.wasBlocked) {
    session.stats.riskyResponsesBlocked++;
    addGovernanceEvent(session, "blocked", inputResult.actions[0]?.description ?? "Input blocked", message);

    const blockedAssistantMessage = {
      id: randomUUID(),
      role: "assistant" as const,
      content: "Your message was blocked by the governance layer. It contained content that violates your active policies.",
      originalContent: null as string | null,
      timestamp: new Date().toISOString(),
      trustScore: "low" as const,
      riskLevel: "blocked" as const,
      explanation: inputResult.actions[0]?.description ?? "Policy violation detected",
      governanceActions: inputResult.actions,
    };

    if (!session.settings.zeroDataRetention) {
      session.messages.push(blockedAssistantMessage);
    }

    res.json(
      SendMessageResponse.parse({
        userMessage,
        assistantMessage: blockedAssistantMessage,
        wasBlocked: true,
        maskedFields: inputResult.maskedFields,
      })
    );
    return;
  }

  if (inputResult.maskedFields.length > 0) {
    addGovernanceEvent(session, "masked", `Masked fields: ${inputResult.maskedFields.join(", ")}`, message);
  }

  const chatHistory = session.messages
    .filter((m) => m.id !== userMessage.id)
    .slice(-20)
    .map((m) => ({
      role: m.role as "user" | "assistant",
      content: m.content,
    }));

  let aiRaw: string;
  let explanation: string;
  try {
    ({ response: aiRaw, explanation } = await generateAIResponse(
      inputResult.processedContent,
      chatHistory,
      provider,
    ));
  } catch (error) {
    res.status(502).json({ error: getProviderErrorMessage(provider, error) });
    return;
  }
  const outputResult = processOutput(aiRaw, session);

  if (outputResult.wasBlocked) {
    session.stats.riskyResponsesBlocked++;
    addGovernanceEvent(session, "blocked", outputResult.actions[0]?.description ?? "Output blocked", aiRaw);
  } else if (outputResult.riskLevel === "warning") {
    session.stats.warningsIssued++;
    addGovernanceEvent(session, "warning", outputResult.actions[0]?.description ?? "Warning in output", aiRaw);
  } else {
    session.stats.safeResponses++;
    addGovernanceEvent(session, "safe", "Response passed all governance checks", aiRaw);
  }

  const assistantMessage = {
    id: randomUUID(),
    role: "assistant" as const,
    content: outputResult.processedContent,
    originalContent: outputResult.wasModified ? outputResult.originalContent : null,
    timestamp: new Date().toISOString(),
    trustScore: outputResult.trustScore,
    riskLevel: outputResult.riskLevel,
    explanation,
    governanceActions: outputResult.actions,
  };

  if (!session.settings.zeroDataRetention) {
    session.messages.push(assistantMessage);
  }

  res.json(
    SendMessageResponse.parse({
      userMessage,
      assistantMessage,
      wasBlocked: outputResult.wasBlocked,
      maskedFields: [...inputResult.maskedFields, ...outputResult.maskedFields],
    })
  );
});

router.get("/chat/history", async (req, res): Promise<void> => {
  const sessionId = getSessionId(req, res);
  const session = getSession(sessionId);

  res.setHeader("Cache-Control", "no-store");
  res.json(
    GetChatHistoryResponse.parse({
      messages: session.messages,
    })
  );
});

router.post("/chat/clear", async (req, res): Promise<void> => {
  const sessionId = getSessionId(req, res);
  clearSession(sessionId);

  res.json(
    ClearChatHistoryResponse.parse({
      success: true,
      message: "All session data has been permanently erased",
    })
  );
});

export default router;
