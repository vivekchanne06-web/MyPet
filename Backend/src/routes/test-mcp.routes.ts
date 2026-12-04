import express from "express";
import { testMcpController } from "../controller/test-mcp.controller.ts";

const router = express.Router();

router.post("/test", testMcpController);

export default router;