import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import { createClient } from 'redis';
import userRoutes from './routes/user.js';
import { connectRabbitMQ } from './config/rabbitmq.js';

dotenv.config();
connectDB();
connectRabbitMQ();

if (!process.env.REDIS_URL) {
    console.error("REDIS_URL not set in .env");
    process.exit(1);
}

export const redisClient = createClient({
    url: process.env.REDIS_URL,
});

redisClient.connect()
    .then(() => console.log("Connected to Redis"))
    .catch((error) => {
        console.error("Failed to connect to Redis", error);
        process.exit(1);
    });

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
app.use('/api/v1', userRoutes); 

const port = Number(process.env.PORT) || 5000;
app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});