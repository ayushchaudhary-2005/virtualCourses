import React from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { FaArrowLeftLong } from "react-icons/fa6";

const Profile = () => {
  const navigate = useNavigate();
  const { userData } = useSelector((state) => state.user);

  const firstLetter = userData?.name?.charAt(0)?.toUpperCase() || "U";
  const roleLabel = userData?.role
    ? userData.role.charAt(0).toUpperCase() + userData.role.slice(1)
    : "User";
  const bio = userData?.description?.trim() || "No bio added yet";
  const enrolledCoursesCount =
    userData?.enrolledCourses?.length || userData?.enorlledCourses?.length || 0;

  return (
    <div className="min-h-screen bg-[#f3f5f7] px-4 py-8 sm:px-6">
      <div className="mx-auto flex min-h-[85vh] w-full max-w-4xl items-center justify-center">
        <div className="w-full max-w-2xl rounded-[2rem] bg-white p-6 shadow-[0_18px_45px_rgba(15,23,42,0.08)] sm:p-8">
          <button
            onClick={() => navigate("/")}
            className="mb-6 flex h-11 w-11 items-center justify-center rounded-full text-2xl text-black transition hover:bg-black/5"
            aria-label="Go to home page"
          >
            <FaArrowLeftLong />
          </button>

          <div className="flex flex-col items-center text-center">
            {userData?.photoURL ? (
              <img
                src={userData.photoURL}
                alt={userData?.name || "User profile"}
                className="h-28 w-28 rounded-full object-cover shadow-md sm:h-32 sm:w-32"
              />
            ) : (
              <div className="flex h-28 w-28 items-center justify-center rounded-full bg-black text-4xl font-semibold text-white shadow-md sm:h-32 sm:w-32">
                {firstLetter}
              </div>
            )}

            <h1 className="mt-6 text-3xl font-bold text-[#1f2937] sm:text-4xl">
              {userData?.name || "User Name"}
            </h1>
            <p className="mt-1 text-lg text-[#7c8797]">{roleLabel}</p>
          </div>

          <div className="mt-10 space-y-6 text-[#374151]">
            <p className="text-base font-medium sm:text-lg">
              <span className="font-bold">Email:</span> {userData?.email || "Not available"}
            </p>

            <p className="text-base font-medium sm:text-lg">
              <span className="font-bold">Bio:</span> {bio}
            </p>

            <p className="text-base font-medium sm:text-lg">
              <span className="font-bold">Enrolled Courses:</span> {enrolledCoursesCount}
            </p>
          </div>

          <div className="mt-10 flex justify-center">
            <button
              onClick={() => navigate("/editProfile")}
              className="rounded-xl bg-black px-8 py-3 text-base font-semibold text-white transition hover:bg-[#1f1f1f]"
            >
              Edit Profile
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
