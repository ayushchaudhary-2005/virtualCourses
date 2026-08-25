import express from 'express';
import dotenv from 'dotenv'
import connectDb from './config/db.js';
import cookieParser from 'cookie-parser';
import authRouter from './routes/authRouter.js';
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import userRouter from './routes/userRouter.js';
import courseRouter from './routes/courseRouter.js';
import paymentRouter from './routes/paymentRouter.js';
import reviewRouter from './routes/reviewRouter.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const publicDirectory = path.resolve(__dirname, "public");

const app=express();
const PORT=process.env.PORT;
app.use(express.json());
app.use(cookieParser());
app.use(cors({
    origin:"https://virtualcoursesfrontend.onrender.com",
    credentials:true
}))
app.use("/public", express.static(publicDirectory));


app.use("/api/auth",authRouter);
app.use("/api/user",userRouter)
app.use("/api/course",courseRouter)
app.use("/api/order",paymentRouter)
app.use("/api/review",reviewRouter)

app.get('/',(req,res)=>{
    res.send('Hello from Server');
});

app.listen(PORT,async()=>{
    console.log("Server started");
    await connectDb();
})
