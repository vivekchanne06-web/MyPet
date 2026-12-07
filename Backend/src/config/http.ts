import type { RequestHandler } from "express";
const counts = new Map<string, number>();
let total = 0;
let reset = 0;
export const limitAi: RequestHandler = (req, res, next) => {
  if (Date.now() >= reset) {
    counts.clear();
    total = 0;
    reset = Date.now() + 60000;
  }
  const ip = req.ip || "local";
  const count = counts.get(ip) || 0;
  if (count >= 5 || total >= 30) {
    res
      .set("Retry-After", String(Math.ceil((reset - Date.now()) / 1000)))
      .status(429)
      .json({ success: false, message: "Please try again in a minute." });
    return;
  }
  total++;
  counts.set(ip, count + 1);
  next();
};
export const cors: RequestHandler = (req, res, next) => {
  const origin = req.get("origin");
  if (
    origin &&
    (
      process.env.FRONTEND_ORIGINS ||
      "http://localhost:5173,http://127.0.0.1:5173"
    )
      .split(",")
      .map((s) => s.trim())
      .includes(origin)
  ) {
    res.set("Access-Control-Allow-Origin", origin).vary("Origin");
    res
      .set("Access-Control-Allow-Headers", "Content-Type")
      .set("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  }
  if (req.method === "OPTIONS") {
    res.sendStatus(204);
    return;
  }
  next();
};
