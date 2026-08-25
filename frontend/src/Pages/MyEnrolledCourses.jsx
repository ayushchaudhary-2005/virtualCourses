import React, { useMemo } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { FaArrowLeftLong } from "react-icons/fa6";
import { getMediaUrl } from "../utils/media";

function MyEnrolledCourses() {
  const navigate = useNavigate();
  const { userData } = useSelector((state) => state.user);
  const { courseData } = useSelector((state) => state.course);

  const enrolledCourseEntries = userData?.enrolledCourses || userData?.enorlledCourses || [];
  const publishedCourses = Array.isArray(courseData) ? courseData : [];
  const isLoadingCourses = courseData === null && enrolledCourseEntries.length > 0;

  const enrolledCourses = useMemo(() => {
    if (!Array.isArray(enrolledCourseEntries) || enrolledCourseEntries.length === 0) {
      return [];
    }

    return enrolledCourseEntries
      .map((entry) => {
        if (entry && typeof entry === "object" && (entry._id || entry.title)) {
          return entry;
        }

        return publishedCourses.find((course) => String(course?._id) === String(entry)) || null;
      })
      .filter(Boolean);
  }, [enrolledCourseEntries, publishedCourses]);

  return (
    <div className="min-h-screen bg-[#f5f5f5] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="flex h-12 w-12 items-center justify-center rounded-full text-2xl text-black transition hover:bg-black/5"
          aria-label="Go back"
        >
          <FaArrowLeftLong />
        </button>

        <div className="mt-4 text-center">
          <h1 className="text-3xl font-bold text-[#1f2937] sm:text-4xl">My Enrolled Courses</h1>
          <p className="mt-2 text-sm text-black/55 sm:text-base">
            Continue learning from your purchased courses.
          </p>
        </div>

        {isLoadingCourses ? (
          <div className="mt-10 rounded-[2rem] bg-white px-6 py-16 text-center shadow-[0_16px_44px_rgba(15,23,42,0.08)]">
            <h2 className="text-2xl font-bold text-black">Loading your courses...</h2>
          </div>
        ) : enrolledCourses.length === 0 ? (
          <div className="mt-10 rounded-[2rem] bg-white px-6 py-16 text-center shadow-[0_16px_44px_rgba(15,23,42,0.08)]">
            <h2 className="text-2xl font-bold text-black">No enrolled courses found</h2>
            <p className="mt-3 text-sm text-black/55 sm:text-base">
              Enroll in a course first, then it will appear here.
            </p>
            <button
              type="button"
              onClick={() => navigate("/all-courses")}
              className="mt-6 rounded-xl bg-black px-6 py-3 text-sm font-semibold text-white transition hover:bg-black/85"
            >
              Browse Courses
            </button>
          </div>
        ) : (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {enrolledCourses.map((course) => (
              <article
                key={course?._id}
                className="overflow-hidden rounded-[1.6rem] border border-black/10 bg-white shadow-[0_18px_45px_rgba(15,23,42,0.1)]"
              >
                <div className="h-52 overflow-hidden bg-[#111827]">
                  {course?.thumbNail ? (
                    <img
                      src={getMediaUrl(course.thumbNail, course.updatedAt)}
                      alt={course?.title || "Course thumbnail"}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-end bg-[linear-gradient(135deg,#111827_0%,#2563eb_55%,#0ea5e9_100%)] p-5">
                      <p className="max-w-[12ch] text-3xl font-black uppercase leading-tight text-white">
                        {course?.category || "Course"}
                      </p>
                    </div>
                  )}
                </div>

                <div className="space-y-2 px-5 py-4">
                  <h2 className="line-clamp-2 text-xl font-bold text-[#111827]">
                    {course?.title || "Untitled Course"}
                  </h2>
                  <p className="text-sm font-medium text-black/55">
                    {course?.category || "Uncategorized"}
                  </p>
                  <p className="text-sm text-black/50">{course?.level || "All levels"}</p>

                  <button
                    type="button"
                    onClick={() => navigate(`/viewlecture/${course?._id}`)}
                    className="mt-4 w-full rounded-xl bg-black px-4 py-3 text-sm font-semibold text-white transition hover:bg-black/85"
                  >
                    Watch Now
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default MyEnrolledCourses;
