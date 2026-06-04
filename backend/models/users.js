import mongoose, { Mongoose } from 'mongoose'
 
const userSchema=new mongoose.Schema({
    name:{
        type:String,
        required:true,
        maxLength:40,
        minLength:2
    },
    description:{
        type:String

    },
    email:{
        type:String,
        required:true,
        unique:true
    },
    photoURL:{
        type:String,
        default:""

    },
    password:{
        type:String,
        required:true,
    },
    role:{
        type:String,
        enum:["student","educator"],
        required:true
    },
    enorlledCourses:[{
         type: mongoose.Schema.Types.ObjectId,
        ref:"Courses"

    }],
    resetOtp: {
        type: String
    },

    otpExpires: {
        type: Date
    },

    isOtpVerified: {
        type: Boolean,
        default: false
    }

},{timestamps:true});

const User=mongoose.model("User",userSchema);
 export default User;
