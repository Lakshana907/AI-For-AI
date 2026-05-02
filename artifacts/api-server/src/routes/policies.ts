import { Router, type IRouter } from "express";
import { randomUUID } from "crypto";
import { getSession } from "../lib/session-store";
import {
  CreatePolicyBody,
  UpdatePolicyParams,
  UpdatePolicyBody,
  DeletePolicyParams,
  GetPoliciesResponse,
  UpdatePolicyResponse,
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

router.get("/policies", async (req, res): Promise<void> => {
  const sessionId = getSessionId(req, res);
  const session = getSession(sessionId);

  res.json(GetPoliciesResponse.parse({ policies: session.policies }));
});

router.post("/policies", async (req, res): Promise<void> => {
  const parsed = CreatePolicyBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const sessionId = getSessionId(req, res);
  const session = getSession(sessionId);

  const newPolicy = {
    id: randomUUID(),
    title: parsed.data.title,
    description: parsed.data.description,
    category: parsed.data.category as "privacy" | "content" | "data" | "financial" | "custom",
    active: true,
    createdAt: new Date().toISOString(),
  };

  session.policies.push(newPolicy);

  res.status(201).json(newPolicy);
});

router.patch("/policies/:id", async (req, res): Promise<void> => {
  const params = UpdatePolicyParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdatePolicyBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const sessionId = getSessionId(req, res);
  const session = getSession(sessionId);

  const idx = session.policies.findIndex((p) => p.id === params.data.id);
  if (idx === -1) {
    res.status(404).json({ error: "Policy not found" });
    return;
  }

  const updated = { ...session.policies[idx], ...parsed.data };
  session.policies[idx] = updated;

  res.json(UpdatePolicyResponse.parse(updated));
});

router.delete("/policies/:id", async (req, res): Promise<void> => {
  const params = DeletePolicyParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const sessionId = getSessionId(req, res);
  const session = getSession(sessionId);

  const idx = session.policies.findIndex((p) => p.id === params.data.id);
  if (idx === -1) {
    res.status(404).json({ error: "Policy not found" });
    return;
  }

  session.policies.splice(idx, 1);
  res.sendStatus(204);
});

export default router;
