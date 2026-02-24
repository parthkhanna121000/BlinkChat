import express from 'express';
import dotenv from 'dotenv';
import { startSendOtpConsumer } from './consumer.js';

dotenv.config();
const PORT = process.env.PORT || 5001;

startSendOtpConsumer();

const app = express();
 app.listen(process.env.PORT, () =>{
        console.log(`Server is running on port ${process.env.PORT}`);
 })