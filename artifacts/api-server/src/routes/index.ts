import { Router, type IRouter } from "express";
import healthRouter from "./health";
import chatRouter from "./chat";
import policiesRouter from "./policies";
import sessionSettingsRouter from "./session-settings";
import analyticsRouter from "./analytics";

const router: IRouter = Router();

router.use(healthRouter);
router.use(chatRouter);
router.use(policiesRouter);
router.use(sessionSettingsRouter);
router.use(analyticsRouter);

export default router;
