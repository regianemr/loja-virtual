import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import connectDB from './config/connectDB.js';
dotenv.config()

import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import morgan from 'morgan';
import userRouter from './route/user.route.js';

const app = express();
app.use(cors({
  credentials: true,
  origin: process.env.FRONTEND_URL
}));
app.use(cookieParser());
app.use(express.json());
app.use(morgan());
app.use(helmet({
  crossOriginResourcePolicy:false
}));

const PORT = 8080 || process.env.PORT;

app.get('/', (req, res) => {
  res.json({ message:'SERVIDOR OK' })
})

app.use("/api/user", userRouter)

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`SERVIDOR RODANDO NA PORTA ${PORT}`);
  })
}) 