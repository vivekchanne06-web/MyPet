import express from "express";
import petRouter from "./routes/pet.route.ts";
import aiRouter from "./routes/ai.routes.ts";
import aiRecommendRouter from "./routes/aiRecommend.route.ts";
import testMcpRouter from "./routes/test-mcp.routes.ts";

const app = express();
app.use(express.json());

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

export default app;