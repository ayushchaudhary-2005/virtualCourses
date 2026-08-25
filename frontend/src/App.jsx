import React from "react"
import Home from "./Pages/Home"
import {Routes,Route} from "react-router-dom";
import Login from "./Pages/login";
import SignUp from "./Pages/signUp"; 
export const serverURL="https://virtualcoursesbackend.onrender.com"
import { ToastContainer } from 'react-toastify';
import useCurrentUser from "./customHooks/getCurrentUser";
import Profile from "./Pages/Profile";
import EditProfile from "./Pages/EditProfile";
import { useSelector } from "react-redux";
import { Navigate } from "react-router-dom";
import ForgotPassword from "./Pages/forgotPassword";
import {DashBoard} from "./Pages/Educator/DashBoard.jsx"
import {Courses} from "./Pages/Educator/Courses.jsx"
import CreateCourse from "./Pages/Educator/CreateCourses.jsx"
import useCreatorCourses from "./customHooks/getCreatorCourse.js";
import EditCourse from "./Pages/Educator/EditCourses.jsx" 
import usePublishedCourse  from  "./customHooks/getPublishedCourse.js";
import AllCourses from "./Pages/AllCourses.jsx";
import CreateLecture from "./Pages/Educator/CreateLecture.jsx";
import  EditLecture  from "./Pages/Educator/EditLecture.jsx";
import ViewCourse from "./Pages/ViewCourse.jsx";
import ScrollToTop from "./components/ScrollToTop.jsx";
import ViewLectures from "./Pages/ViewLectures.jsx";
import MyEnrolledCourses from "./Pages/MyEnrolledCourses.jsx";
function App() {
  useCurrentUser();
  useCreatorCourses();
  usePublishedCourse();
  const {userData} = useSelector(state=>state.user)
 

  return (
    <>
    
     <ToastContainer />
     <ScrollToTop/>

    <Routes>
    <Route path="/" element={<Home />} />
    <Route path="/signup" element={!userData ? <SignUp /> : <Navigate to="/" />} />
    <Route path="/login" element={<Login />} />
    <Route path="/profile" element={userData ? <Profile /> : <Navigate to="/signup" />} />
    <Route path="/edit-profile" element={userData ? <EditProfile /> : <Navigate to="/signup" />} />
    <Route path="/forget" element={<ForgotPassword/>}></Route>
    <Route path="/editProfile" element={<EditProfile/>}></Route>
    <Route path="/dashboard" element={userData?.role === "educator" ? <DashBoard /> : <Navigate to="/signup" />} />
    <Route path="/courses" element={userData?.role === "educator" ? <Courses /> : <Navigate to="/signup" />} />
    <Route path="/all-courses" element={<AllCourses />} />
    <Route path="/createcourses" element={userData?.role === "educator" ? <CreateCourse/> : <Navigate to="/signup" />} />
    <Route path="/createcourse" element={userData?.role === "educator" ? <Navigate to="/createcourses" replace /> : <Navigate to="/signup" />} />
    <Route path="/editcourse/:courseId" element={userData?.role === "educator" ? <EditCourse/> : <Navigate to="/signup" />} />
    <Route path="/createlecture/:courseId" element={userData?.role === "educator" ? <CreateLecture/> : <Navigate to="/signup" />} />
    <Route path='/editlecture/:courseId/:lectureId' element={userData?.role === "educator" 
      ? <EditLecture/> : <Navigate to={"/signup"} />}/>
    
    <Route path="/viewcourse/:courseId" element={userData ? <ViewCourse /> : <Navigate to={"/signup"} />} />

    <Route path="/viewlecture/:courseId" element={userData ? <ViewLectures /> : <Navigate to={"/signup"} />} />
    <Route path="/mycourses" element={userData ? <MyEnrolledCourses/> : <Navigate to={"/signup"} />} />
    </Routes>
    
    </>
  )
}

export default App
