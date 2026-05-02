import { Router, type IRouter } from "express";
import { randomUUID } from "crypto";
import { getSession } from "../lib/session-store";
import {
  UpdateSessionSettingsBody,
  GetSessionSettingsResponse,
  UpdateSessionSettingsResponse,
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

router.get("/session/settings", async (req, res): Promise<void> => {
  const sessionId = getSessionId(req, res);
  const session = getSession(sessionId);

  res.json(GetSessionSettingsResponse.parse(session.settings));
});

router.patch("/session/settings", async (req, res): Promise<void> => {
  const parsed = UpdateSessionSettingsBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const sessionId = getSessionId(req, res);
  const session = getSession(sessionId);

  Object.assign(session.settings, parsed.data);

  res.json(UpdateSessionSettingsResponse.parse(session.settings));
});

export default router;
