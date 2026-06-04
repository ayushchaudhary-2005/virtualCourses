import React from "react";
import Nav from "../components/Nav.jsx";
import Logos from "../components/Logos.jsx";
import ExploreCourses from "../components/ExploreCourses.jsx";
import CardPage from "../components/CardPage.jsx";
import home from "../assets/home1.jpg";
import { SiViaplay } from "react-icons/si";
import ai from "../assets/ai.png";
import ai1 from "../assets/searchAi.png";
import { useNavigate } from "react-router-dom";

function Home() {
  const navigate = useNavigate();

  return (
    <div className="w-full overflow-hidden bg-white">
      <section className="relative w-full">
        <div className="relative z-20">
          <Nav />
        </div>

        <div className="relative min-h-[100svh] sm:min-h-0">
          <img
            src={home}
            className="absolute inset-0 h-full w-full object-cover object-center sm:static sm:block sm:h-auto sm:w-full"
            alt="Students learning online"
          />

          <div className="absolute inset-0 bg-black/45" />

          <div className="absolute inset-x-0 top-0 z-10 mx-auto flex h-full w-full max-w-7xl items-start justify-center px-4 pb-56 pt-28 sm:px-6 sm:pb-44 sm:pt-20 md:px-8 lg:pb-48 lg:pt-24">
            <div className="flex w-full max-w-5xl flex-col items-center text-center">
              <h1 className="max-w-[19rem] text-balance text-[2.35rem] font-bold leading-[1.05] text-white sm:max-w-5xl sm:text-[2.8rem] sm:leading-tight md:text-[3.8rem] lg:text-[4.8rem]">
                Grow Your Skills to Advance Your Career Path
              </h1>

              <p className="mt-4 max-w-[19rem] text-sm leading-7 text-white/80 sm:max-w-2xl sm:text-base md:text-lg">
                Explore immersive virtual courses, sharpen practical skills, and move forward with confidence on any screen.
              </p>

              <div className="mt-7 flex w-full max-w-[18rem] flex-col items-center justify-center gap-3 sm:mt-8 sm:max-w-none sm:flex-row sm:gap-4">
                <button
                  onClick={() => navigate("/all-courses")}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/80 px-5 py-3 text-sm font-medium text-white transition hover:scale-105 hover:bg-white/10 sm:w-auto sm:max-w-xs sm:px-6 sm:text-base"
                >
                  View All Courses
                  <SiViaplay className="h-6 w-6 fill-white sm:h-7 sm:w-7" />
                </button>

                <button className="flex w-full items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-medium text-black transition hover:scale-105 hover:bg-white/90 sm:w-auto sm:max-w-xs sm:px-6 sm:text-base">
                  Search With AI
                  <img src={ai} className="hidden h-7 w-7 rounded-full md:block" alt="AI search icon" />
                  <img src={ai1} className="h-8 w-8 rounded-full md:hidden" alt="AI search icon" />
                </button>
              </div>
            </div>
          </div>

          <div className="absolute inset-x-0 bottom-10 z-20 sm:bottom-16 lg:bottom-20 xl:bottom-24">
            <Logos />
          </div>
        </div>
      </section>

      <ExploreCourses />
      <CardPage />
    </div>
  );
}

export default Home;
