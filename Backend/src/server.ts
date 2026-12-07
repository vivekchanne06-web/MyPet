import dns from "node:dns";
dns.setServers(["1.1.1.1", "8.8.8.8"]);

import "dotenv/config";
import app from "./app.ts";
import connectDB from "./config/db.ts";
import { prepareCatalog } from "./services/catalog.ts";
import { closeMcpClient } from "./services/mcp.service.ts";
import mongoose from "mongoose";

await connectDB();
await prepareCatalog();
const server = app.listen(Number(process.env.PORT || 3000), () =>
  console.log("myPet API ready")
);
async function stop() {
  server.close();
  await closeMcpClient();
  await mongoose.disconnect();
}
process.once("SIGINT", stop);
process.once("SIGTERM", stop);
