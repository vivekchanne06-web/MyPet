import { cors, limitAi } from "./config/http.ts";
import type { ErrorRequestHandler } from "express";
import express from "express";
import petRouter from "./routes/pet.route.ts";
import aiRouter from "./routes/ai.routes.ts";
import aiRecommendRouter from "./routes/aiRecommend.route.ts";
import testMcpRouter from "./routes/test-mcp.routes.ts";

const app = express();
app.use(cors);
app.use(express.json({ limit: "12kb" }));
app.use(["/api/ai", "/api/aiRecommend", "/api/mcp"], limitAi);

app.get("/health", (req, res) => {
  res.send({
    sucess: true,
    message: "hello, this is health check for my pet backend",
    status: 200,
  });
});

app.use("/api/pets", petRouter);
app.use("/api/ai", aiRouter);
app.use("/api/aiRecommend", aiRecommendRouter);
app.use("/api/mcp", testMcpRouter);

const errors: ErrorRequestHandler = (err, _req, res, _next) => {
  const status = err.status === 400 || err.status === 413 ? err.status : 500;
  res
    .status(status)
    .json({
      success: false,
      message:
        status === 500 ? "Pet service unavailable." : "Invalid request body.",
    });
};
app.use(errors);
export default app;
