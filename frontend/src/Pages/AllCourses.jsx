import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { FaCheckSquare, FaRegSquare, FaStar } from "react-icons/fa";
import { FaArrowLeftLong } from "react-icons/fa6";
import { FiSearch } from "react-icons/fi";
import { HiOutlineSparkles } from "react-icons/hi2";
import { toast } from "react-toastify";
import { serverURL } from "../App";
import { setUserData } from "../redux/userSlice";
import { getMediaUrl } from "../utils/media";
import logo from "../assets/logo.jpg";

const categoryOptions = [
  "App Development",
  "AI/ML",
  "AI Tools",
  "Data Science",
  "Data Analytics",
  "Ethical Hacking",
  "UI UX Designing",
  "Web Development",
  "Others",
];

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

function AllCourses() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { courseData } = useSelector((state) => state.course);
  const { userData } = useSelector((state) => state.user);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const isLoadingCourses = courseData === null;

  const allCourses = Array.isArray(courseData) ? courseData : [];

  const filteredCourses = allCourses.filter((course) => {
    const matchesCategory =
      selectedCategories.length === 0 || selectedCategories.includes(course?.category);

    const normalizedSearch = searchTerm.trim().toLowerCase();
    const searchableText = [
      course?.title,
      course?.category,
      course?.subTitle,
      course?.description,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    const matchesSearch =
      normalizedSearch === "" || searchableText.includes(normalizedSearch);

    return matchesCategory && matchesSearch;
  });

  const handleCategoryToggle = (category) => {
    setSelectedCategories((prev) =>
      prev.includes(category)
        ? prev.filter((item) => item !== category)
        : [...prev, category]
    );
  };

  const handleAiSearch = () => {
    const promptValue = window.prompt(
      "What kind of course are you looking for?",
      searchTerm
    );

    if (promptValue === null) {
      return;
    }

    setSearchTerm(promptValue);
  };

  const handleLogout = async () => {
    try {
      await axios.get(serverURL + "/api/auth/logout", { withCredentials: true });
      dispatch(setUserData(null));
      toast.success("Logout successfull");
      navigate("/");
    } catch (error) {
      toast.error(error.response?.data?.message || "Logout failed");
    }
  };

  const getPriceLabel = (price) => {
    const numericPrice = Number(price);

    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      return "Free";
    }

    return currencyFormatter.format(numericPrice);
  };

  const firstLetter = userData?.name?.charAt(0)?.toUpperCase() || "U";

  return (
    <div className="min-h-screen bg-[#050505] text-white">
      <div className="mx-auto flex min-h-screen w-full max-w-[1600px] flex-col px-3 py-3 sm:px-4 lg:flex-row lg:px-5">
        <aside className="w-full shrink-0 rounded-[2rem] border border-white/10 bg-black/80 p-4 shadow-[0_24px_70px_rgba(0,0,0,0.4)] backdrop-blur-xl lg:sticky lg:top-3 lg:h-[calc(100vh-1.5rem)] lg:w-[290px] lg:p-6">
          <div className="flex items-center justify-between gap-4 lg:flex-col lg:items-start">
            <button
              onClick={() => navigate("/")}
              className="flex items-center gap-3 rounded-2xl transition hover:bg-white/5"
            >
              <img
                src={logo}
                alt="Virtual Courses logo"
                className="h-14 w-14 rounded-2xl border border-white/10 bg-white object-cover"
              />
              <div>
                <p className="text-xs uppercase tracking-[0.28em] text-white/40">
                  VC
                </p>
                <p className="text-sm font-semibold text-white/90">Virtual Courses</p>
              </div>
            </button>

            <button
              onClick={() => navigate("/")}
              className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-white/10 lg:hidden"
            >
              <FaArrowLeftLong className="text-xs" />
              Back
            </button>
          </div>

          <div className="mt-8">
            <button
              onClick={() => navigate("/")}
              className="hidden items-center gap-2 text-left text-xl font-semibold text-white transition hover:text-white/80 lg:inline-flex"
            >
              <FaArrowLeftLong className="text-sm" />
              Filter by Category
            </button>

            <div className="mt-6 rounded-[2rem] border border-white/10 bg-[#1f2634] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
              <button
                onClick={handleAiSearch}
                className="flex w-full items-center justify-between rounded-2xl bg-black px-4 py-3 text-sm font-semibold text-white transition hover:bg-black/80"
              >
                Search with AI
                <HiOutlineSparkles className="text-lg text-fuchsia-400" />
              </button>

              <div className="mt-4 rounded-2xl border border-white/10 bg-black/20 px-3 py-3">
                <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-black/30 px-3">
                  <FiSearch className="text-white/45" />
                  <input
                    value={searchTerm}
                    onChange={(event) => setSearchTerm(event.target.value)}
                    placeholder="Search courses"
                    className="h-11 w-full bg-transparent text-sm text-white outline-none placeholder:text-white/35"
                  />
                </div>

                <button
                  onClick={() => {
                    setSearchTerm("");
                    setSelectedCategories([]);
                  }}
                  className="mt-3 text-xs font-medium text-white/60 transition hover:text-white"
                >
                  Clear all filters
                </button>
              </div>

              <div className="mt-4 space-y-3">
                {categoryOptions.map((category) => {
                  const isSelected = selectedCategories.includes(category);

                  return (
                    <label
                      key={category}
                      className="flex cursor-pointer items-center gap-3 text-sm text-white/70 transition hover:text-white"
                    >
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => handleCategoryToggle(category)}
                        className="hidden"
                      />
                      <span className="text-base text-white">
                        {isSelected ? <FaCheckSquare /> : <FaRegSquare />}
                      </span>
                      <span>{category}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>
        </aside>

        <main className="mt-4 min-w-0 flex-1 rounded-[2rem] border border-black/5 bg-[#f7f7f9] text-black shadow-[0_28px_80px_rgba(0,0,0,0.24)] lg:ml-5 lg:mt-0">
          <header className="flex flex-col gap-4 rounded-t-[2rem] bg-[#d8d8d8] px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm font-medium uppercase tracking-[0.25em] text-black/45">
                All Courses
              </p>
              <h1 className="mt-1 text-2xl font-bold text-black sm:text-3xl">
                Explore every published course
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {userData && (
                <button
                  onClick={() =>
                    navigate(userData?.role === "educator" ? "/dashboard" : "/profile")
                  }
                  className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-full border border-black/10 bg-white text-sm font-semibold text-black shadow-sm"
                >
                  {userData?.photoURL ? (
                    <img
                      src={userData.photoURL}
                      alt={userData.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    firstLetter
                  )}
                </button>
              )}

              {userData?.role === "educator" && (
                <button
                  onClick={() => navigate("/dashboard")}
                  className="rounded-2xl bg-black px-6 py-3 text-sm font-semibold text-white transition hover:bg-black/85"
                >
                  Dashboard
                </button>
              )}

              {userData ? (
                <button
                  onClick={handleLogout}
                  className="rounded-2xl border border-black/10 bg-white px-6 py-3 text-sm font-semibold text-black transition hover:bg-black/5"
                >
                  LogOut
                </button>
              ) : (
                <button
                  onClick={() => navigate("/login")}
                  className="rounded-2xl border border-black/10 bg-white px-6 py-3 text-sm font-semibold text-black transition hover:bg-black/5"
                >
                  Login
                </button>
              )}
            </div>
          </header>

          <section className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            <div className="mb-6 flex flex-col gap-3 rounded-[1.75rem] border border-black/5 bg-white px-5 py-4 shadow-[0_14px_40px_rgba(15,23,42,0.07)] sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-black/80">
                  {filteredCourses.length} course{filteredCourses.length === 1 ? "" : "s"} found
                </p>
                <p className="mt-1 text-sm text-black/55">
                  Browse by category or narrow things down with search.
                </p>
              </div>

              {selectedCategories.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {selectedCategories.map((category) => (
                    <span
                      key={category}
                      className="rounded-full bg-black px-3 py-1.5 text-xs font-semibold text-white"
                    >
                      {category}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {isLoadingCourses ? (
              <div className="rounded-[2rem] border border-dashed border-black/10 bg-white px-6 py-16 text-center shadow-[0_14px_40px_rgba(15,23,42,0.06)]">
                <h2 className="text-2xl font-bold text-black">Loading courses...</h2>
                <p className="mt-3 text-sm text-black/60">
                  We are gathering the latest published courses for you.
                </p>
              </div>
            ) : filteredCourses.length === 0 ? (
              <div className="rounded-[2rem] border border-dashed border-black/10 bg-white px-6 py-16 text-center shadow-[0_14px_40px_rgba(15,23,42,0.06)]">
                <h2 className="text-2xl font-bold text-black">No courses found</h2>
                <p className="mt-3 text-sm text-black/60">
                  Try a different search or remove some category filters.
                </p>
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {filteredCourses.map((course) => (
                  <article
                    key={course._id}
                    onClick={() => navigate(`/viewcourse/${course._id}`)}
                    className="cursor-pointer overflow-hidden rounded-[1.6rem] border border-black/10 bg-white shadow-[0_18px_45px_rgba(15,23,42,0.1)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_22px_55px_rgba(15,23,42,0.14)]"
                  >
                    <div className="h-56 overflow-hidden bg-[#111827]">
                      {course?.thumbNail ? (
                        <img
                          src={getMediaUrl(course.thumbNail, course.updatedAt)}
                          alt={course.title}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full flex-col justify-between bg-[linear-gradient(135deg,#0b1120_0%,#1d4ed8_42%,#ec4899_100%)] p-5 text-white">
                          <span className="text-sm font-semibold uppercase tracking-[0.32em] text-white/75">
                            Virtual Courses
                          </span>
                          <div>
                            <p className="max-w-[13ch] text-3xl font-black uppercase leading-tight">
                              {course?.category || "Course"}
                            </p>
                            <p className="mt-3 inline-flex rounded-full bg-white/12 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em]">
                              Premium Track
                            </p>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="space-y-3 px-6 py-5">
                      <h2 className="line-clamp-2 text-[1.45rem] font-bold leading-snug text-[#111827]">
                        {course?.title || "Untitled Course"}
                      </h2>

                      <p className="text-base font-medium text-black/55">
                        {course?.category || "Others"}
                      </p>

                      <div className="flex items-center justify-between pt-2 text-sm">
                        <span className="text-lg font-bold text-[#111827]">
                          {getPriceLabel(course?.price)}
                        </span>

                        <span className="inline-flex items-center gap-1.5 font-semibold text-black/60">
                          <FaStar className="text-[#e0b100]" />
                          5.0
                        </span>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}

export default AllCourses;
