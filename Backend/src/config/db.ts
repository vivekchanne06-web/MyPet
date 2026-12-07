import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();

export default async function connectDB() {
  if (!process.env.MONGO_URI) throw new Error("Set MONGO_URI in Backend/.env");
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 8000,
    });
    console.log("MongoDB connected");
  } catch {
    throw new Error(
      "Could not connect to MongoDB. Check connection settings and network access."
    );
  }
}
