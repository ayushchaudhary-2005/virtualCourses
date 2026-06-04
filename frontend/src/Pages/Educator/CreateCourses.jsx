import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaArrowLeftLong } from "react-icons/fa6";
import axios from "axios";
import { serverURL } from "../../App";
import {toast} from "react-toastify";
import { useDispatch } from "react-redux";
import { bumpCourseRefresh } from "../../redux/courseSlice";

const categoryOptions = [
  { value: "", label: "Select Category" },
  { value: "App Development", label: "App Development" },
  { value: "AI/ML", label: "AI/ML" },
  { value: "AI Tools", label: "AI Tools" },
  { value: "Data Science", label: "Data Science" },
  { value: "Data Analytics", label: "Data Analytics" },
  { value: "Ethical Hacking", label: "Ethical Hacking" },
  { value: "UI UX Designing", label: "UI UX Designing" },
  { value: "Web Development", label: "Web Development" },
  { value: "Others", label: "Others" },
];

export const CreateCourse = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
  };

  const handleCourse = async () => {
    setLoading(true);
    try{
        let result = await axios.post(serverURL+"/api/course/create",{title,category},{withCredentials:true});
        console.log(result.data);
        dispatch(bumpCourseRefresh());
        setLoading(false);
        navigate("/courses");
        toast.success("Course created successfully");
    }
    catch(error){
        setLoading(false);
        console.log(error);
        toast.error(error.response.data.message);

    }

  }

  return (
    <div className="min-h-screen bg-[#f3f5f7] px-4 py-8 sm:px-6 sm:py-10">
      <div className="mx-auto max-w-4xl rounded-[1.75rem] bg-white p-6 shadow-[0_18px_45px_rgba(15,23,42,0.08)] sm:p-8 md:p-10">
        <div className="relative mb-10 flex items-center justify-center">
          <button
            onClick={() => navigate("/courses")}
            className="absolute left-0 inline-flex h-11 w-11 items-center justify-center rounded-full text-2xl text-black transition hover:bg-black/5"
            aria-label="Go to courses page"
          >
            <FaArrowLeftLong />
          </button>

          <h1 className="text-3xl font-bold tracking-tight text-[#111827] sm:text-[2.3rem]">
            Create Course
          </h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-7">
          <div>
            <label
              htmlFor="course-title"
              className="mb-3 block text-lg font-semibold text-[#111827]"
            >
              Course Title
            </label>
            <input
              id="course-title"
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Enter course title"
              className="h-14 w-full rounded-xl border border-black/10 bg-white px-5 text-base text-[#111827] outline-none transition focus:border-black"
            />
          </div>

          <div>
            <label
              htmlFor="course-category"
              className="mb-3 block text-lg font-semibold text-[#111827]"
            >
              Category
            </label>
            <select
              id="course-category"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className="h-14 w-full rounded-xl border border-black/10 bg-white px-5 text-base font-medium text-[#111827] outline-none transition focus:border-black"
            >
              {categoryOptions.map((option) => (
                <option key={option.value || "placeholder"} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className="mt-2 inline-flex h-14 w-full items-center justify-center rounded-xl bg-black text-lg font-semibold text-white transition hover:bg-[#1f1f1f]"
          onClick={handleCourse}>
            Create
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateCourse;
