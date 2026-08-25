import React, { useState } from "react";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { ClipLoader } from "react-spinners";
import axios from "axios";
import { serverURL } from "../App";
import { toast } from "react-toastify";
import { useDispatch } from "react-redux";
import { setUserData } from "../redux/userSlice";
import { signInWithPopup } from "firebase/auth";
import { auth,provider } from "../../utils/firebase";
import logo from "../assets/logo.jpg";
import { FaArrowLeftLong } from "react-icons/fa6";

function Login() {
  const [show, setShow] = useState(false);
  const navigate=useNavigate();
  const [loading, setLoading] = useState(false);
  const [email , setEmail] = useState("");
  const [password , setPassword] = useState("");
  const dispatch = useDispatch();


  const handleSignIn = async () => {
    setLoading(true);
    try{
      let result= await axios.post(serverURL+"/api/auth/login",{password,email},{withCredentials:true});
      setLoading(false);
      dispatch(setUserData(result.data));
      navigate("/");
      toast.success("Login successfully");
    }
    catch(error){
      setLoading(false);
      console.log(error);
      toast.error(error.response.data.message);


    }}

    const googleLogin = async () => {
        try{
          let response = await signInWithPopup(auth,provider);
          let user = response.user;
          console.log(response);
          let name = user.displayName;
          let email = user.email;
          let result = await axios.post(serverURL+"/api/auth/googleAuth",{name,email},{withCredentials:true});
          dispatch(setUserData(result.data));
          toast.success("Google authentication successfull");
          navigate("/");
    
    
        }
        catch(error){
          console.log(error);
          toast.error(error.response?.data?.message || error.message || "Google login failed");
    
        }
      }
    


  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
      
      <div className="flex flex-col md:flex-row w-full max-w-4xl rounded-2xl shadow-lg overflow-hidden">

        {/* LEFT SIDE */}
        <div className="w-full md:w-1/2 bg-white p-6 sm:p-8">
          <button
            type="button"
            onClick={() => navigate("/")}
            className="mb-6 flex h-11 w-11 items-center justify-center rounded-full text-xl text-black transition hover:bg-black/5"
            aria-label="Go to home page"
          >
            <FaArrowLeftLong />
          </button>

          
          <form className="space-y-4">
            <div className="flex justify-center flex-wrap items-center">
              <p className="text-4xl font-bold">Welcome Back</p>
              <br></br>
              <br></br>
              <br></br>
              <p className=" text-gray-600">Login your account here</p>
            </div>
             {/* Email */}
            <div>
              <label className="text-sm font-medium">Email</label>
              <input
                type="email"
                placeholder="Your Email"
                className="w-full border border-gray-300 rounded-md p-2 mt-1 
                focus:outline-none focus:border-black hover:border-black transition"
               onChange={(e)=>setEmail(e.target.value)} value={email}/>
            </div>

            {/* Password */}
            <div>
              <label className="text-sm font-medium">Password</label>

              <div className="relative">
                <input
                  type={show ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Your password"
                  className="w-full border border-gray-300 rounded-md p-2 pr-10 mt-1
                  focus:outline-none focus:border-black hover:border-black transition"
                 onChange={(e)=>setPassword(e.target.value)} value={password}/>

                {/* Eye Icon */}
                <span
                  className="absolute right-3 top-3 cursor-pointer text-gray-600"
                  onClick={() => setShow(!show)}
                >
                  {show ? <FaEyeSlash /> : <FaEye />}
                </span>
              </div>
            </div>
    

            {/* Submit */}
            <button type="button" className="w-full bg-black text-white py-2 rounded-md mt-4 hover:bg-gray-900 transition" disabled={loading} onClick={handleSignIn}>
              {loading ? <ClipLoader size={30}/> : "login"}
            </button>
            

            <div className="flex justify-center cursor-pointer">
              <p className="text-gray-600" onClick={()=>navigate("/forget")}>forgot password</p>
            </div>
              


            <div className="text-[#6f6f6f]"> Don't have an account?<span
             className="underline underline-offset-1 text-black cursor-pointer ml-1"
            onClick={() => navigate("/signUp")}
            >SignUp</span>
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
              className="w-full border py-2 rounded-md flex items-center justify-center gap-2 hover:bg-gray-100 transition" onClick={googleLogin}
            >
              <span className="font-semibold">G</span>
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

export default Login;
