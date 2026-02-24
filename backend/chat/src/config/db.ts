// backend/chat/src/config/db.ts
import mongoose from "mongoose";

const connectDb = async () => {
  const url = process.env.MONGO_URI;

  if (!url) {
    throw new Error(
      "MONGO_URI is not defined in environment variables. Check your .env file!"
    );
  }

  try {
    await mongoose.connect(url, {
      dbName: "Chatappmicroserviceapp", // specify your DB name
      // No need for useNewUrlParser or useUnifiedTopology in Mongoose 7+
    });

    console.log("✅ Connected to MongoDB successfully");
  } catch (error: any) {
    console.error("❌ Failed to connect to MongoDB");
    console.error("Error message:", error.message);
    console.error("Topology info:", error.reason?.type || "N/A");

    process.exit(1);
  }
};

export default connectDb;