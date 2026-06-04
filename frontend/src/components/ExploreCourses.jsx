import React from "react";
import { useNavigate } from "react-router-dom";
import {
  FaArrowCircleRight,
  FaChartBar,
  FaCode,
  FaLaptopCode,
  FaUsers,
} from "react-icons/fa";
import { HiOutlineSparkles } from "react-icons/hi2";
import { MdDesignServices, MdOutlinePhoneIphone, MdSecurity } from "react-icons/md";
import { SiOpenai } from "react-icons/si";

const courseCategories = [
  {
    id: 1,
    title: "Web Development",
    Icon: FaLaptopCode,
    bgClass: "bg-[#f8d8f6]",
  },
  {
    id: 2,
    title: "UI UX Designing",
    Icon: MdDesignServices,
    bgClass: "bg-[#dcffe6]",
  },
  {
    id: 3,
    title: "App Development",
    Icon: MdOutlinePhoneIphone,
    bgClass: "bg-[#ffc9d8]",
  },
  {
    id: 4,
    title: "Ethical Hacking",
    Icon: MdSecurity,
    bgClass: "bg-[#f2d2ff]",
  },
  {
    id: 5,
    title: "AI/ML",
    Icon: SiOpenai,
    bgClass: "bg-[#defeea]",
  },
  {
    id: 6,
    title: "Data Science",
    Icon: HiOutlineSparkles,
    bgClass: "bg-[#ffcad9]",
  },
  {
    id: 7,
    title: "Data Analytics",
    Icon: FaChartBar,
    bgClass: "bg-[#f3d3ff]",
  },
  {
    id: 8,
    title: "AI Tools",
    Icon: FaCode,
    bgClass: "bg-[#dcffe6]",
  },
];

function ExploreCourses() {
  const navigate = useNavigate();

  return (
    <section className="bg-[#f9f7f3] px-4 py-14 sm:px-6 sm:py-16 lg:px-8 lg:py-24">
      <div className="mx-auto grid w-full max-w-7xl gap-12 lg:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)] lg:items-center">
        <div className="mx-auto flex w-full max-w-xl flex-col items-center text-center lg:mx-0 lg:items-start lg:text-left">
          <span className="rounded-full bg-black px-4 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-white/90">
            Learn Smarter
          </span>

          <h2 className="mt-5 max-w-md text-4xl font-bold leading-tight text-black sm:text-5xl">
            Explore
            <br />
            Our Courses
          </h2>

          <p className="mt-5 max-w-md text-base leading-8 text-black/70 sm:text-lg">
            Pick a learning path that fits your goals and build practical skills with
            guided lessons, projects, and community support.
          </p>

          <button
            onClick={() => navigate("/all-courses")}
            className="mt-8 inline-flex items-center gap-3 rounded-2xl bg-black px-6 py-3.5 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-black/90 sm:text-base"
          >
            Explore Courses
            <FaArrowCircleRight className="h-6 w-6" />
          </button>

          <div className="mt-8 flex items-center gap-3 rounded-2xl border border-black/10 bg-white px-4 py-4 text-left shadow-[0_16px_40px_rgba(15,23,42,0.08)] sm:max-w-sm">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#defeea] text-[#123f3a]">
              <FaUsers className="h-5 w-5" />
            </div>
            <p className="text-sm font-medium leading-6 text-black/70">
              Beginner se advanced tak curated tracks jo har device par easily follow ho
              sakein.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:gap-6">
          {courseCategories.map(({ id, title, Icon, bgClass }) => (
            <div
              key={id}
              className="group flex flex-col items-center text-center"
            >
              <div
                className={`${bgClass} flex aspect-square w-full max-w-[9.5rem] items-center justify-center rounded-[2rem] border border-black/5 shadow-[0_16px_36px_rgba(15,23,42,0.08)] transition duration-300 group-hover:-translate-y-1`}
              >
                <Icon className="h-10 w-10 text-black/55 sm:h-12 sm:w-12" />
              </div>
              <p className="mt-3 text-sm font-medium text-black/75 sm:text-base">
                {title}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default ExploreCourses;
