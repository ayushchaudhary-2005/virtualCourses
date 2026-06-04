import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { FaArrowLeftLong } from "react-icons/fa6";
import { FiEdit3 } from "react-icons/fi";
import axios from "axios";
import { toast } from "react-toastify";
import { useDispatch, useSelector } from "react-redux";
import { serverURL } from "../../App";
import useCourseLecture from "../../customHooks/getCourseLecture";
import {
  setLectureCourseData,
  setLectureData,
} from "../../redux/lectureSlice";

function CreateLecture(){
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { courseId } = useParams();
    const { lectureData, lectureCourseData } = useSelector((state) => state.lecture);
    const [lectureTitle, setLectureTitle] = useState("");
    const [isCreating, setIsCreating] = useState(false);

  useCourseLecture(courseId);

    const handleCreateLecture = async () => {
      if (!courseId) {
        toast.error("Course id is missing");
        return;
      }

      const trimmedTitle = lectureTitle.trim();

      if (!trimmedTitle) {
        toast.error("Lecture title is required");
        return;
      }

      setIsCreating(true);

      try {
        const result = await axios.post(
          `${serverURL}/api/course/createlecture/${courseId}`,
          { lectureTitle: trimmedTitle },
          { withCredentials: true }
        );

        dispatch(setLectureCourseData(result.data?.course || null));
        dispatch(setLectureData(result.data?.course?.lectures || []));
        setLectureTitle("");
        toast.success("Lecture created successfully");
      } catch (error) {
        console.log(error);
        toast.error(error?.response?.data?.message || "Failed to create lecture");
      } finally {
        setIsCreating(false);
      }
    };

    const handleSubmit = (event) => {
      event.preventDefault();
      handleCreateLecture();
    };

    const lectures = Array.isArray(lectureData) ? lectureData : [];
    const courseTitle = lectureCourseData?.title || "your course";

    return (
      <div className="min-h-screen bg-[#f3f5f7] px-4 py-8 sm:px-6 sm:py-10">
        <div className="mx-auto max-w-3xl rounded-[1.75rem] bg-white p-6 shadow-[0_18px_45px_rgba(15,23,42,0.08)] sm:p-8 md:p-10">
          <div className="mb-8 flex items-start gap-3">
            <button
              onClick={() => navigate(`/editcourse/${courseId}`)}
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-2xl text-black transition hover:bg-black/5"
              aria-label="Back to course"
            >
              <FaArrowLeftLong />
            </button>

            <div>
              <h1 className="text-3xl font-bold tracking-tight text-[#111827] sm:text-[2.3rem]">
                Let&apos;s Add a Lecture
              </h1>
              <p className="mt-2 text-sm text-[#6b7280] sm:text-base">
                Enter the title and add your video lectures to enhance your course content.
              </p>
              <p className="mt-2 text-sm font-medium text-[#111827]">
                Course: {courseTitle}
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <input
              type="text"
              value={lectureTitle}
              onChange={(event) => setLectureTitle(event.target.value)}
              placeholder="e.g. Introduction to Mern Stack"
              className="h-14 w-full rounded-xl border border-black/20 bg-white px-5 text-base text-[#111827] outline-none transition focus:border-black"
            />

            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => navigate(`/editcourse/${courseId}`)}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#f3f4f6] px-6 text-base font-semibold text-[#111827] transition hover:bg-[#e5e7eb]"
              >
                <FaArrowLeftLong className="text-sm" />
                Back to Course
              </button>

              <button
                type="submit"
                disabled={isCreating}
                className="inline-flex h-12 items-center justify-center rounded-xl bg-black px-6 text-base font-semibold text-white transition hover:bg-[#1f1f1f] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isCreating ? "Creating..." : "Create Lecture"}
              </button>
            </div>
          </form>

          <div className="mt-8 space-y-3">
            {lectures.length === 0 ? (
              <div className="rounded-xl border border-dashed border-black/15 bg-[#fafafa] px-5 py-6 text-center text-sm text-[#6b7280]">
                No lectures added yet. Create your first lecture title above.
              </div>
            ) : (
              lectures.map((lecture, index) => (
                <div
                  key={lecture._id || `${lecture.lectureTitle}-${index}`}
                  className="flex items-center justify-between gap-4 rounded-xl bg-[#f8fafc] px-5 py-4"
                >
                  <p className="text-sm font-semibold text-[#111827] sm:text-base">
                    {`Lecture - ${index + 1}. ${lecture.lectureTitle}`}
                  </p>

                  <button
                    type="button"
                    onClick={() => navigate(`/editlecture/${courseId}/${lecture._id}`)}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full text-lg text-[#6b7280] transition hover:bg-black/5 hover:text-[#111827]"
                    aria-label={`Edit ${lecture.lectureTitle}`}
                  >
                    <FiEdit3 />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    );
}

export default CreateLecture;
