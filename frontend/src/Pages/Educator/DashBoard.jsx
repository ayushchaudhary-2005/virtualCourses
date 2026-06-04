import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { FaArrowLeftLong } from "react-icons/fa6";
import { serverURL } from "../../App";

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const getInitial = (name) => name?.charAt(0)?.toUpperCase() || "E";

export const DashBoard = () => {
  const navigate = useNavigate();
  const { userData } = useSelector((state) => state.user);
  const [courses, setCourses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statsUnavailable, setStatsUnavailable] = useState(false);

  useEffect(() => {
    const fetchCreatorCourses = async () => {
      if (userData?.role !== "educator") {
        setIsLoading(false);
        return;
      }

      try {
        const result = await axios.get(`${serverURL}/api/course/getcreator`, {
          withCredentials: true,
        });

        setCourses(Array.isArray(result.data) ? result.data : []);
        setStatsUnavailable(false);
      } catch (error) {
        console.error("Failed to fetch creator courses", error);
        setCourses([]);
        setStatsUnavailable(true);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCreatorCourses();
  }, [userData?.role]);

  const summary = useMemo(() => {
    const totalCourses = courses.length;
    const publishedCourses = courses.filter((course) => course?.isPublished).length;
    const totalEarnings = courses.reduce((sum, course) => {
      const price = Number(course?.price) || 0;
      const enrolledStudents = Array.isArray(course?.enrolledStudents)
        ? course.enrolledStudents.length
        : 0;

      return sum + price * enrolledStudents;
    }, 0);

    return {
      totalCourses,
      publishedCourses,
      totalEarnings,
    };
  }, [courses]);

  const welcomeName = userData?.name || "Educator";
  const subtitle =
    userData?.description?.trim() ||
    (summary.totalCourses
      ? `${summary.totalCourses} course${summary.totalCourses === 1 ? "" : "s"} created`
      : "Start building your educator space");
  const earningsLabel = isLoading
    ? "Calculating..."
    : currencyFormatter.format(summary.totalEarnings);

  return (
    <div className="min-h-screen bg-[#f3f5f7] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <button
          onClick={() => navigate("/")}
          className="mb-6 flex h-11 w-11 items-center justify-center rounded-full text-2xl text-black transition hover:bg-black/5"
          aria-label="Go to home page"
        >
          <FaArrowLeftLong />
        </button>

        <div className="rounded-[2rem] bg-white p-6 shadow-[0_18px_45px_rgba(15,23,42,0.08)] sm:p-8 lg:p-10">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              {userData?.photoURL ? (
                <img
                  src={userData.photoURL}
                  alt={welcomeName}
                  className="h-28 w-28 rounded-full border-[3px] border-black object-cover"
                />
              ) : (
                <div className="flex h-28 w-28 items-center justify-center rounded-full border-[3px] border-black bg-[#f3f5f7] text-4xl font-semibold text-black">
                  {getInitial(welcomeName)}
                </div>
              )}

              <div className="space-y-2 text-[#111827]">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-3xl font-bold tracking-tight sm:text-[2.15rem]">
                    Welcome, {welcomeName}
                  </h1>
                  <span className="text-sm font-semibold uppercase tracking-[0.3em] text-[#6b7280]">
                    Educator
                  </span>
                </div>

                <p className="text-xl font-semibold sm:text-2xl">
                  Total Earning : {earningsLabel}
                </p>

                <p className="text-sm font-medium text-[#6b7280] sm:text-base">
                  {subtitle}
                </p>

                {!isLoading && !statsUnavailable && (
                  <p className="text-sm text-[#4b5563]">
                    {summary.publishedCourses} published course
                    {summary.publishedCourses === 1 ? "" : "s"}
                  </p>
                )}

                {statsUnavailable && (
                  <p className="text-sm text-[#b45309]">
                    Live course totals are unavailable right now.
                  </p>
                )}
              </div>
            </div>

            <div className="md:min-w-[240px]">
              <button
                onClick={() => navigate("/courses")}
                className="w-full rounded-2xl bg-black px-6 py-4 text-base font-semibold text-white transition hover:bg-[#1f1f1f]"
              >
                Create Courses
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashBoard;
