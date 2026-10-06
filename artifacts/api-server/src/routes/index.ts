import { Router, type IRouter } from "express";
import chatRouter from "./chat";
import policiesRouter from "./policies";
import sessionSettingsRouter from "./session-settings";
import analyticsRouter from "./analytics";

const router: IRouter = Router();

router.use(chatRouter);
router.use(policiesRouter);
router.use(sessionSettingsRouter);
router.use(analyticsRouter);

export default router;
