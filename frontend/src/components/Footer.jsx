import React from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import logo from "../assets/logo.jpg";

const quickLinks = [
  { label: "Home", path: "/" },
  { label: "All Courses", path: "/all-courses" },
  { label: "Login", path: "/login" },
];

const categories = [
  "Web Development",
  "App Development",
  "AI/ML",
  "UI/UX Designing",
];

function Footer() {
  const navigate = useNavigate();
  const { userData } = useSelector((state) => state.user);

  const handleProfileNavigation = () => {
    navigate(userData ? "/profile" : "/login");
  };

  return (
    <footer className="bg-black px-4 py-12 text-white sm:px-6 lg:px-8 lg:py-16">
      <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-2 md:gap-12 lg:grid-cols-[minmax(0,1.2fr)_220px_220px] lg:gap-20">
        <div className="max-w-2xl text-center md:col-span-2 md:text-left lg:col-span-1">
          <button
            type="button"
            onClick={() => navigate("/")}
            className="mx-auto flex items-center gap-4 text-left md:mx-0"
          >
            <img
              src={logo}
              alt="Virtual Courses logo"
              className="h-16 w-16 rounded-2xl border border-white/15 object-cover"
            />
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-white/45">
                VC
              </p>
              <p className="mt-1 text-3xl font-bold text-white">Virtual Courses</p>
            </div>
          </button>

          <p className="mt-6 max-w-xl text-base leading-8 text-white/70 sm:text-lg md:max-w-lg">
            AI-powered learning platform to help you grow smarter. Learn
            anything, anytime, anywhere with practical courses and guided
            learning paths.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center md:justify-start">
            <button
              type="button"
              onClick={() => navigate("/all-courses")}
              className="rounded-xl bg-white px-5 py-3 text-sm font-semibold text-black transition hover:bg-white/90"
            >
              Browse Courses
            </button>
            <button
              type="button"
              onClick={handleProfileNavigation}
              className="rounded-xl border border-white/15 px-5 py-3 text-sm font-medium text-white transition hover:bg-white/10"
            >
              {userData ? "My Profile" : "Login Now"}
            </button>
          </div>
        </div>

        <div className="text-center md:text-left">
          <h3 className="text-2xl font-bold text-white sm:text-3xl">Quick Links</h3>

          <div className="mt-6 space-y-4">
            {quickLinks.map((link) => (
              <button
                key={link.path}
                type="button"
                onClick={() => navigate(link.path)}
                className="block w-full text-center text-lg font-medium text-white/80 transition hover:text-white md:text-left"
              >
                {link.label}
              </button>
            ))}

            <button
              type="button"
              onClick={handleProfileNavigation}
              className="block w-full text-center text-lg font-medium text-white/80 transition hover:text-white md:text-left"
            >
              My Profile
            </button>
          </div>
        </div>

        <div className="text-center md:text-left">
          <h3 className="text-2xl font-bold text-white sm:text-3xl">Categories</h3>

          <div className="mt-6 space-y-4">
            {categories.map((category) => (
              <p key={category} className="text-lg font-medium text-white/80">
                {category}
              </p>
            ))}
          </div>
        </div>
      </div>

      <div className="mx-auto mt-10 max-w-7xl border-t border-white/10 pt-5 text-center text-sm text-white/45 md:text-left">
        <p>Copyright 2026 Virtual Courses. Built for modern online learning.</p>
      </div>
    </footer>
  );
}

export default Footer;
