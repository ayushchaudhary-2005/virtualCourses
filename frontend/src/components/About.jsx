import React from "react";
import { FaCircleCheck } from "react-icons/fa6";
import aboutImage from "../assets/about.jpg";

const featureItems = [
  "Simplified Learning",
  "Expert Trainers",
  "Big Experience",
  "LifeTime Access",
];

function About() {
  return (
    <section className="bg-white px-4 py-14 sm:px-6 sm:py-16 lg:px-8 lg:py-24">
      <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.95fr)] lg:gap-16">
        <div className="relative mx-auto w-full max-w-xl lg:max-w-none">
          <div className="overflow-hidden rounded-[1.75rem] bg-[#11a8dd] shadow-[0_24px_60px_rgba(17,168,221,0.22)]">
            <img
              src={aboutImage}
              alt="Student smiling with books"
              className="h-[320px] w-full object-cover object-center sm:h-[430px] lg:h-[560px]"
            />
          </div>

          <div className="absolute bottom-4 left-1/2 w-[88%] max-w-[320px] -translate-x-1/2 rounded-[1.35rem] border border-white/70 bg-white/95 p-4 shadow-[0_18px_45px_rgba(15,23,42,0.18)] backdrop-blur sm:bottom-6 sm:left-auto sm:right-6 sm:w-[58%] sm:max-w-[340px] sm:translate-x-0">
            <div className="overflow-hidden rounded-2xl">
              <img
                src={aboutImage}
                alt="Learning preview"
                className="h-28 w-full object-cover sm:h-36"
              />
            </div>

            <div className="mt-3 flex items-center justify-between text-sm font-medium text-[#111827]">
              <span>Online Learning</span>
              <span className="rounded-full bg-black px-3 py-1 text-xs font-semibold text-white">
                24/7 Access
              </span>
            </div>
          </div>
        </div>

        <div className="max-w-2xl">
          <div className="flex items-center gap-4">
            <span className="text-sm font-semibold uppercase tracking-[0.18em] text-black/70">
              About Us
            </span>
            <span className="h-px w-16 bg-black/80" />
          </div>

          <h2 className="mt-5 text-4xl font-bold leading-tight text-[#101828] sm:text-5xl">
            We Are Maximize Your Learning Growth
          </h2>

          <p className="mt-5 max-w-xl text-base leading-8 text-black/65 sm:text-lg">
            We provide a modern Learning Management System to simplify online
            education, track progress, and enhance student-instructor
            collaboration efficiently.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 sm:gap-x-8 sm:gap-y-5">
            {featureItems.map((item) => (
              <div key={item} className="flex items-center gap-3 text-base text-[#111827]">
                <FaCircleCheck className="shrink-0 text-lg text-black" />
                <span className="font-medium">{item}</span>
              </div>
            ))}
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            <div className="rounded-[1.5rem] bg-[#f6f7fb] px-5 py-5">
              <p className="text-3xl font-bold text-[#101828]">20K+</p>
              <p className="mt-2 text-sm text-black/60">Active learners growing daily</p>
            </div>

            <div className="rounded-[1.5rem] bg-[#f6f7fb] px-5 py-5">
              <p className="text-3xl font-bold text-[#101828]">150+</p>
              <p className="mt-2 text-sm text-black/60">Skill-focused premium courses</p>
            </div>

            <div className="rounded-[1.5rem] bg-[#f6f7fb] px-5 py-5">
              <p className="text-3xl font-bold text-[#101828]">98%</p>
              <p className="mt-2 text-sm text-black/60">Learner satisfaction rate</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default About;
