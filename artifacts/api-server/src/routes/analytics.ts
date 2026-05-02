import { Router, type IRouter } from "express";
import { randomUUID } from "crypto";
import { getSession } from "../lib/session-store";
import {
  GetAnalyticsSummaryResponse,
  GetRiskDistributionResponse,
  GetRecentEventsResponse,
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

router.get("/analytics/summary", async (req, res): Promise<void> => {
  const sessionId = getSessionId(req, res);
  const session = getSession(sessionId);

  const sessionDurationMs = Date.now() - session.sessionStart.getTime();
  const sessionDurationMinutes = Math.floor(sessionDurationMs / 60000);

  const totalActions = session.stats.totalMessages || 1;
  const safeRatio = session.stats.safeResponses / totalActions;
  const privacyScore = Math.min(
    100,
    Math.round(
      50 +
        (session.settings.privacyMode ? 20 : 0) +
        (session.settings.maskSensitiveData ? 15 : 0) +
        (session.settings.filterHarmfulContent ? 10 : 0) +
        (session.settings.zeroDataRetention ? 5 : 0) +
        safeRatio * 10 -
        session.stats.riskyResponsesBlocked * 2
    )
  );

  res.json(
    GetAnalyticsSummaryResponse.parse({
      totalMessages: session.stats.totalMessages,
      protectedInputs: session.stats.protectedInputs,
      riskyResponsesBlocked: session.stats.riskyResponsesBlocked,
      privacyScore,
      warningsIssued: session.stats.warningsIssued,
      safeResponses: session.stats.safeResponses,
      sessionDurationMinutes,
    })
  );
});

router.get("/analytics/risk-distribution", async (req, res): Promise<void> => {
  const sessionId = getSessionId(req, res);
  const session = getSession(sessionId);

  const safeCount = session.stats.safeResponses;
  const warningCount = session.stats.warningsIssued;
  const blockedCount = session.stats.riskyResponsesBlocked;

  res.json(
    GetRiskDistributionResponse.parse({
      data: [
        { label: "Safe", count: Math.max(safeCount, 0), color: "#22c55e" },
        { label: "Warning", count: Math.max(warningCount, 0), color: "#f59e0b" },
        { label: "Blocked", count: Math.max(blockedCount, 0), color: "#ef4444" },
      ],
    })
  );
});

router.get("/analytics/recent-events", async (req, res): Promise<void> => {
  const sessionId = getSessionId(req, res);
  const session = getSession(sessionId);

  res.json(
    GetRecentEventsResponse.parse({
      events: session.events.slice(0, 20),
    })
  );
});

export default router;
