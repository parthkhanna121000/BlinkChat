import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDb from "./config/db.js";
import chatRoutes from "./routes/chat.js";

dotenv.config();
console.log("Mongo URI:", process.env.MONGO_URI);
const startServer = async () => {
  try {
    await connectDb();
    console.log("✅ Connected to MongoDB");

    const app = express();

    // CORS configuration - MUST BE BEFORE ROUTES
    app.use(cors({
      origin: "http://localhost:3000",
      credentials: true,
      methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization"],
    }));

    // Body parsing middleware
    app.use(express.json());
    app.use(express.urlencoded({ extended: true }));

    // Routes
    app.use("/api/v1", chatRoutes);

    const PORT = process.env.PORT || 5002;

    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error("❌ Failed to start server:", error);
    process.exit(1);
  }
};

startServer();