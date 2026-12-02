import dns from "node:dns";
dns.setServers(["1.1.1.1", "8.8.8.8"]);


import app from "./app.ts";
import dotenv from "dotenv";
import connectDB from "./config/db.ts";
dotenv.config();


connectDB();

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});