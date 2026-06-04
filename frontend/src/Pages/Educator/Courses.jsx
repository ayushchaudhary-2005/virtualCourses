import React from "react";
import { useNavigate } from "react-router-dom";
import { FaArrowLeftLong } from "react-icons/fa6";
import { FiEdit3, FiImage } from "react-icons/fi";
import { useSelector } from "react-redux";
import useCreatorCourses from "../../customHooks/getCreatorCourse";
import { getMediaUrl } from "../../utils/media";

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export const Courses = () => {
  const navigate = useNavigate();
  const { creatorCourseData } = useSelector((state) => state.course);
  useCreatorCourses();
  const courses = Array.isArray(creatorCourseData) ? creatorCourseData : [];
  const isLoading = creatorCourseData === null;
  const hasError = false;

  const getPriceLabel = (price) => {
    const numericPrice = Number(price);

    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      return "\u20B9 NA";
    }

    return currencyFormatter.format(numericPrice);
  };

  const getStatusClasses = (isPublished) =>
    isPublished
      ? "bg-[#dcfce7] text-[#166534]"
      : "bg-[#fee2e2] text-[#b91c1c]";

  const renderCourseThumbnail = (course) => {
    if (course?.thumbNail) {
      return (
        <img
          src={getMediaUrl(course.thumbNail, course.updatedAt)}
          alt={course.title}
          className="h-16 w-16 rounded-xl border border-black/10 object-cover"
        />
      );
    }

    return (
      <div className="flex h-16 w-16 items-center justify-center rounded-xl border border-black/10 bg-[#f8f8f8] text-[1.9rem] text-[#111827]">
        <FiImage />
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#f3f5f7] px-4 py-6 sm:px-6 sm:py-8">
      <div className="mx-auto max-w-[1280px]">
        <div className="mb-5 flex items-start justify-between gap-4">
          <div className="flex items-center gap-2 text-[#111827]">
            <button
              onClick={() => navigate("/dashboard")}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full text-xl transition hover:bg-black/5"
              aria-label="Go to dashboard"
            >
              <FaArrowLeftLong />
            </button>
            <h1 className="text-xl font-bold sm:text-2xl">All Created Courses</h1>
          </div>

          <button
            onClick={() => navigate("/createcourses")}
            className="inline-flex h-10 items-center justify-center rounded-md bg-black px-4 text-sm font-semibold text-white transition hover:bg-[#1f1f1f] sm:h-11 sm:px-5"
          >
            Create Course
          </button>
        </div>

        <div className="overflow-hidden rounded-xl bg-white shadow-[0_8px_24px_rgba(15,23,42,0.08)]">
          <div className="overflow-x-auto">
            <div className="min-w-[760px]">
              <div className="grid grid-cols-[2.3fr_0.8fr_0.9fr_0.6fr] gap-4 border-b border-black/15 px-6 py-5 text-sm font-semibold text-[#111827]">
                <p>Courses</p>
                <p>Price</p>
                <p>Status</p>
                <p>Action</p>
              </div>

              {isLoading && (
                <div className="px-6 py-10 text-center text-sm text-[#6b7280]">
                  Loading your courses...
                </div>
              )}

              {!isLoading && hasError && (
                <div className="px-6 py-10 text-center text-sm text-[#b45309]">
                  We could not load your courses right now.
                </div>
              )}

              {!isLoading && !hasError && courses.length === 0 && (
                <div className="border-b border-black/15 px-6 py-10 text-center">
                  <p className="text-base font-semibold text-[#111827]">No courses created yet</p>
                </div>
              )}

              {!isLoading &&
                !hasError &&
                courses.map((course) => (
                  <div
                    key={course._id}
                    className="grid grid-cols-[2.3fr_0.8fr_0.9fr_0.6fr] items-center gap-4 border-b border-black/15 px-6 py-5 text-sm"
                  >
                    <div className="flex min-w-0 items-center gap-4">
                      {renderCourseThumbnail(course)}

                      <p className="truncate font-medium text-[#111827]">
                        {course?.title || "Title"}
                      </p>
                    </div>

                    <p className="font-medium text-[#111827]">{getPriceLabel(course?.price)}</p>

                    <div>
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getStatusClasses(
                          course?.isPublished
                        )}`}
                      >
                        {course?.isPublished ? "Published" : "Draft"}
                      </span>
                    </div>

                    <div>
                      <button
                        onClick={() => navigate(`/editcourse/${course._id}`)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full text-lg text-[#111827] transition hover:bg-black/5"
                        aria-label={`Edit ${course?.title || "course"}`}
                      >
                        <FiEdit3 />
                      </button>
                    </div>
                  </div>
                ))}

              <div className="px-6 py-5 text-center text-xs text-[#9ca3af]">
                A list of your recent courses.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Courses;
