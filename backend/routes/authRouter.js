import express from "express"
import { signUp, login , logout, sendOtp, verifyOtp, resetPassword, googleAuth } from "../controllers/authController.js";

const authRouter = express.Router();

authRouter.post("/signUp",signUp);
authRouter.post("/login",login);
authRouter.get("/logout",logout);
authRouter.post("/sendOtp",sendOtp);
authRouter.post("/verifyOtp",verifyOtp);
authRouter.post("/resetPassword",resetPassword);
authRouter.post("/googleAuth",googleAuth);




 
export default authRouter;