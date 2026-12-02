import express from "express";
import petRouter from "./routes/pet.route.ts";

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

export default app;