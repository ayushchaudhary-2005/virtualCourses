import express from "express";
import { RazorpayOrder, verifyPayment } from "../controllers/orderController.js";

const paymentRouter = express.Router();

paymentRouter.post("/razorpay-order",RazorpayOrder);

paymentRouter.post("/verifyPayment",verifyPayment);

export default paymentRouter;


