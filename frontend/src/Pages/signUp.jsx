import React, { useState } from "react";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { FaGoogle } from "react-icons/fa6";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { serverURL } from "../App";
import { toast } from "react-toastify";
import {ClipLoader} from "react-spinners"
import { useDispatch } from "react-redux";
import { setUserData } from "../redux/userSlice";
import { signInWithPopup } from "firebase/auth";
import { auth,provider } from "../../utils/firebase";
import logo from "../assets/logo.jpg";

function SignUp() {
  const [show, setShow] = useState(false);
  const [role, setRole] = useState("student");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const signUpHandlder = async () => {
    setLoading(true);
    try{
       let result = await axios.post(serverURL+"/api/auth/signUp",{name,password,email,role},{withCredentials:true});
       setLoading(false); 
       dispatch(setUserData(result.data));
       navigate("/");
       toast.success("SignUp successfully");

    }
    catch(error){
       setLoading(false);
       console.log(error);
       toast.error(error.response.data.message);

    }
     

  }
   
  const googleSignUp = async () => {
    try{
      let response = await signInWithPopup(auth,provider);
      let user = response.user;
      console.log(response);
      let name = user.displayName;
      let email = user.email;
      let result = await axios.post(serverURL+"/api/auth/googleAuth",{name,email,role},{withCredentials:true});
      dispatch(setUserData(result.data));
      toast.success("Google authentication successfull");
      navigate("/");


    }
    catch(error){
      console.log(error);
      toast.error(error.response?.data?.message || error.message || "Google signup failed");

    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
      
      <div className="flex flex-col  md:flex-row w-full max-w-4xl rounded-2xl shadow-lg overflow-hidden">

        {/* LEFT SIDE */}
        <div className="w-full md:w-1/2 bg-white p-6 sm:p-8">
          <h2 className="text-2xl font-bold mb-1">let's get started</h2>
          <p className="text-gray-500 mb-6">Create your account</p>

          <form className="space-y-4" onSubmit={(e)=>e.preventDefault()}>

            {/* Name */}
            <div>
              <label className="text-sm font-medium">Name</label>
              <input
                type="text"
                placeholder="Your name"
                className="w-full border border-gray-300 rounded-md p-2 mt-1 
                focus:outline-none focus:border-black hover:border-black transition"
                onChange={(e)=>{setName(e.target.value)}} value={name}/>
            </div>

            {/* Email */}
            <div>
              <label className="text-sm font-medium">Email</label>
              <input
                type="email"
                placeholder="Your Email"
                className="w-full border border-gray-300 rounded-md p-2 mt-1 
                focus:outline-none focus:border-black hover:border-black transition"
              onChange={(e)=>{setEmail(e.target.value)}} value={email}/>
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="text-sm font-medium">Password</label>

              <div className="relative">
                <input
                  type={show ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Your password"
                  className="w-full border border-gray-300 rounded-md p-2 pr-10 mt-1
                  focus:outline-none focus:border-black hover:border-black transition"
                 onChange={(e)=>{setPassword(e.target.value)}} value={password}/>

                {/* Eye Icon */}
                <span
                  className="absolute right-3 top-3 cursor-pointer text-gray-600"
                  onClick={() => setShow(!show)}
                >
                  {show ? <FaEyeSlash /> : <FaEye />}
                </span>
              </div>
            </div>

            {/* Role Buttons */}
            <div className="flex gap-3 mt-2">
              <button
                type="button"
                onClick={() => setRole("student")}
                className={`px-4 py-2 rounded-full border transition ${
                  role === "student"
                    ? "bg-black text-white"
                    : "hover:bg-gray-100"
                }`}
              >
                Student
              </button>

              <button
                type="button"
                onClick={() => setRole("educator")}
                className={`px-4 py-2 rounded-full border transition ${
                  role === "educator"
                    ? "bg-black text-white"
                    : "hover:bg-gray-100"
                }`}
              >
                Educator
              </button>
            </div>

            {/* Submit */}
            <button className="w-full bg-black text-white py-2 rounded-md mt-4 hover:bg-gray-900 transition" disabled={loading} onClick={signUpHandlder}>
              { loading ? <ClipLoader size={30}/> : "SignUp"}
            </button>
             

            <div className="text-[#6f6f6f]"> already have an account?<span
             className="underline underline-offset-1 text-black cursor-pointer ml-1"
            onClick={() => navigate("/login")}
            >Login</span>
            </div>

            {/* Divider */}
            <div className="flex items-center gap-2 my-4">
              <div className="flex-1 h-[1px] bg-gray-300"></div>
              <p className="text-sm text-gray-500">Or continue</p>
              <div className="flex-1 h-[1px] bg-gray-300"></div>
            </div>

            {/* Google Button */}
            <button
              type="button"
              className="w-full border py-2 rounded-md flex items-center justify-center gap-2 hover:bg-gray-100 transition" onClick={googleSignUp}
            >
              <span><FaGoogle /></span>
              Google
            </button>

          </form>
        </div>

        {/* RIGHT SIDE */}
        <div className="hidden md:flex w-1/2 bg-black text-white items-center justify-center flex-col">
          <img
            src={logo}
            alt="Virtual Courses logo"
            className="h-28 w-28 rounded-full object-cover shadow-xl border-2 border-black bg-white"
          />
          <p className="mt-4 tracking-[0.25em] text-sm text-white/80">VIRTUAL COURSES</p>
        </div>

      </div>
    </div>
  );
}

export default SignUp;
