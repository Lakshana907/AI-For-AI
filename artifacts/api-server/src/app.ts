import express, { type Express } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import pinoHttp from "pino-http";
import { clerkMiddleware } from "@clerk/express";
import { publishableKeyFromHost } from "@clerk/shared/keys";
import router from "./routes";
import healthRouter from "./routes/health";
import {
  CLERK_PROXY_PATH,
  clerkProxyMiddleware,
  getClerkProxyHost,
} from "./middlewares/clerkProxyMiddleware";
import { requireAuth } from "./middlewares/requireAuth";
import { logger } from "./lib/logger";

const app: Express = express();

app.use((req, _res, next) => {
  const requestUrl = new URL(req.url ?? "/", "https://vercel.local");
  const apiPath = requestUrl.searchParams.get("__path");

  if (apiPath !== null) {
    requestUrl.searchParams.delete("__path");
    req.url = `/api/${apiPath.replace(/^\/+/, "")}${requestUrl.search}`;
  }

  next();
});

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);

app.use(CLERK_PROXY_PATH, clerkProxyMiddleware());
app.use(cors({ credentials: true, origin: true }));
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api", healthRouter);

if (!process.env.CLERK_SECRET_KEY) {
  logger.error(
    "CLERK_SECRET_KEY is not configured; protected API routes are disabled",
  );
  app.use("/api", (_req, res) => {
    res.status(503).json({
      error:
        "API authentication is not configured. Set CLERK_SECRET_KEY in the API server environment.",
    });
  });
} else {
  app.use(
    clerkMiddleware((req) => ({
      publishableKey: publishableKeyFromHost(
        getClerkProxyHost(req) ?? "",
        process.env.CLERK_PUBLISHABLE_KEY,
      ),
    })),
  );

  app.use("/api", requireAuth, router);
}

export default app;
