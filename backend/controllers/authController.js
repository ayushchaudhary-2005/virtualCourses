import User from "../models/users.js";
import validator from "validator";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import generateToken from "../config/token.js";
import sendMail from "../config/nodemailer.js";

export const signUp = async (req,res) => {
    try{
        let {name,password,email,role} = req.body; 
        
        let userExists=await User.findOne({email});
        if(userExists){
            return res.status(400).json({message:"User already exists"});
        }
        if(!validator.isEmail(email)){
            return res.status(400).json({message:"Wrong email"});
        }
        if(password.length<6){
            return res.status(400).json({message:"Need long length password"});
        }
        let hashPassword=await bcrypt.hash(password,10);
        let user=await User.create({
            name,
            role,
            password:hashPassword,
            email
        });
        let token = await generateToken(user._id); 
        res.cookie("token",token,{
            httpOnly:true,
            secure:false,
            sameSite:"Strict",
            maxAge:7*24*60*60*1000
            
        });
        return res.status(201).json(user);
    }
    catch(error){
        return res.status(401).json({message:`SignUp error:${error}`})
    }
}
  

export const login = async (req,res) => {
    try{
        let {email,password}=req.body;
        let user = await User.findOne({email});
        if(!user){
            return res.status(400).json({message:"Invalid credentials"});
        }
        let isMatch = await bcrypt.compare(password,user.password);
        if(!isMatch){
            return res.status(400).json({message:"Invalid credentials"});
        } 
        let token = await generateToken(user._id);
        res.cookie("token",token,{
            httpOnly:true,
            secure:false,
            sameSite:"Strict",
            maxAge:7*24*60*60*1000

        })
        return res.status(201).json(user);

    }
    catch(error){
        return res.status(400).json({message:`SignUp error: ${error}`});
    }

}

export const logout = async (req,res) => {
    try{
        await res.clearCookie("token");
        return res.status(201).json({message:"Logout successfully"});
    }
    catch(error){
        return res.status(400).json({message:`logout error: ${error}`})
    }

}
  
export const sendOtp = async (req,res) => {
    try{
        let {email} = req.body;
        let user = await User.findOne({email});
        if(!user){
            return res.status(400).json({message:"Invalid user"});
        }
        let otp = Math.floor(1000 + Math.random() * 9000).toString();
        await sendMail(email,otp);
        let expiryOfOtp = Date.now() + 5 * 60 * 1000;
        user.resetOtp = otp;
        user.otpExpires = expiryOfOtp;
        user. isOtpVerified = false;
        await user.save(); 
        return res.status(201).send({message:"Otp sent successfully"});
    }
    catch(error){
                console.error("Send OTP email failed:", error?.message || error);
                return res.status(503).json({
                    message: "OTP email service is not configured correctly. Please update the Gmail app password in backend/.env.",
                });

    }

}



export const verifyOtp = async (req,res) => {
    try{
        let {email,otp} = req.body;
        let user = await User.findOne({email});
        if(!user || user.resetOtp!=otp || user.otpExpires < Date.now()){
             return res.status(400).json({message:"Invalid otp"});
        }
        user.resetOtp = null;
        user.otpExpires = null;
        user. isOtpVerified = true;
        await user.save();
        return res.status(201).send({message:"Otp verification successfully"});

    }
    catch(error){
        return res.status(400).json({message:`Send Otp error: ${error}`});

    }

}


export const resetPassword = async (req, res) => {
  try {
    let { email, password } = req.body;

    let user = await User.findOne({ email });

    if (!user || !user.isOtpVerified) {
      return res.status(400).json({ message: "Invalid user" });
    }

    let hashPassword = await bcrypt.hash(password, 10);

    user.password = hashPassword;
    user.resetOtp = null;
    user.otpExpires = null;
    user.isOtpVerified = false;

    await user.save();

    return res.status(201).json({
      message: "Reset password successfully"
    });

  } catch (error) {
    return res.status(400).json({
      message: `Reset password error: ${error.message}`
    });
  }
};

export const googleAuth = async (req,res) => {
    try{
        let {email,name,role} = req.body;

        if(!email || !name){
            return res.status(400).json({message:"Name and email are required"});
        }

        if(!validator.isEmail(email)){
            return res.status(400).json({message:"Wrong email"});
        }

        let user = await User.findOne({email});
        if(!user){
            if(role !== "student" && role !== "educator"){
                return res.status(400).json({message:"Role is required for new Google users"});
            }

            const randomPassword = crypto.randomBytes(32).toString("hex");
            const hashPassword = await bcrypt.hash(randomPassword,10);
            user = await User.create({
                email,
                name,
                role,
                password:hashPassword
            });
        }
        let token = await generateToken(user._id);
        res.cookie("token",token,{
            httpOnly:true,
            secure:false,
           sameSite:"Strict",
            maxAge:7*24*60*60*1000
        })
        const userData = user.toObject();
        delete userData.password;
        return res.status(201).json(userData);
    }
    catch(error){
        return res.status(400).json({message:`Google Authentication error: ${error}`});

    }

}
