import app from "../artifacts/api-server/src/app";

export default function handleRequest(
  req: Parameters<typeof app>[0],
  res: Parameters<typeof app>[1],
): void {
  const requestUrl = new URL(req.url ?? "/", "https://vercel.local");
  const apiPath = requestUrl.searchParams.get("__path");

  if (apiPath === null) {
    res.status(400).json({ error: "Missing API route" });
    return;
  }

  requestUrl.searchParams.delete("__path");
  req.url = `/api/${apiPath.replace(/^\/+/, "")}${requestUrl.search}`;
  app(req, res);
}
