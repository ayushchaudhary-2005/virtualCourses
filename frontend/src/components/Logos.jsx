import React from "react";
import { FaBroadcastTower, FaUsers } from "react-icons/fa";
import { GiPadlock } from "react-icons/gi";
import { HiMiniCurrencyDollar } from "react-icons/hi2";
import { BsHeadset } from "react-icons/bs";

const features = [
  {
    id: 1,
    title: "20k+ online Courses",
    Icon: FaBroadcastTower,
  },
  {
    id: 2,
    title: "Lifetime Access",
    Icon: GiPadlock,
  },
  {
    id: 3,
    title: "Value for money",
    Icon: HiMiniCurrencyDollar,
  },
  {
    id: 4,
    title: "Lifetime Support",
    Icon: BsHeadset,
  },
  {
    id: 5,
    title: "Community Support",
    Icon: FaUsers,
  },
];

function Logos() {
  return (
    <div className="relative z-20 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-center gap-3 lg:flex-nowrap lg:gap-4">
        {features.map(({ id, title, Icon }) => (
          <div
            key={id}
            className="flex w-full items-center justify-center gap-3 rounded-full border border-white/35 bg-white/90 px-4 py-4 text-center text-[#183b3d] shadow-[0_14px_35px_rgba(0,0,0,0.18)] backdrop-blur-md sm:w-auto sm:min-w-[220px] sm:max-w-[270px] sm:flex-1 sm:px-5"
          >
            <Icon className="h-7 w-7 shrink-0 text-[#163c3f]" />
            <span className="text-sm font-medium sm:text-base">{title}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Logos;
