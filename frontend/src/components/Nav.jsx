import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { FaBars, FaTimes } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { serverURL } from "../App";
import { toast } from "react-toastify";
import { setUserData } from "../redux/userSlice";
import axios from "axios";
import logo from "../assets/logo.jpg";

function Navbar() {
  const { userData } = useSelector((state) => state.user);
  const [open, setOpen] = useState(false);
  const [dropdown, setDropdown] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const firstLetter = userData?.name?.charAt(0)?.toUpperCase() || "U";

  const handleLogout = async () => {
    try {
      await axios.get(serverURL + "/api/auth/logout", { withCredentials: true });
      dispatch(setUserData(null));
      toast.success("Logout successfull");
      setDropdown(false);
      setOpen(false);
    } catch (error) {
      toast.error(error.response?.data?.message || "Logout failed");
    }
  };

  return (
    <>
      <div className="fixed inset-x-0 top-0 z-50 px-2.5 py-2.5 sm:px-5 sm:py-3 lg:px-8">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between rounded-[24px] border border-white/10 bg-black/80 px-3 py-2.5 shadow-[0_18px_60px_rgba(0,0,0,0.45)] backdrop-blur-xl sm:rounded-[28px] sm:px-6 sm:py-3">
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-3 rounded-full transition hover:opacity-95"
          >
            <img
              src={logo}
              alt="Virtual Courses logo"
              className="h-11 w-11 rounded-full border-2 border-white/15 bg-white object-cover shadow-[0_8px_24px_rgba(255,255,255,0.08)] sm:h-16 sm:w-16"
            />
            <div className="hidden sm:block text-left">
              <p className="text-xs uppercase tracking-[0.28em] text-white/50">
                Virtual Courses
              </p>
              <p className="text-sm font-semibold text-white/90">
                Learn without limits
              </p>
            </div>
          </button>

          <div className="hidden md:flex items-center gap-3 relative">
            {!userData ? (
              <button
                onClick={() => navigate("/login")}
                className="rounded-2xl bg-white px-6 py-3 text-sm font-semibold text-black shadow-[0_10px_30px_rgba(255,255,255,0.18)] transition hover:-translate-y-0.5 hover:bg-white/95"
              >
                Login
              </button>
            ) : (
              <>
                {userData.role === "educator" && (
                  <button
                    onClick={() => navigate("/dashboard")}
                    className="rounded-2xl border border-white/15 bg-white/5 px-5 py-3 text-sm font-medium text-white transition hover:bg-white/10"
                  >
                    Dashboard
                  </button>
                )}

                <button
                  onClick={() => navigate("/mycourses")}
                  className="rounded-2xl border border-white/15 bg-white/5 px-5 py-3 text-sm font-medium text-white transition hover:bg-white/10"
                >
                  My Courses
                </button>

                <button
                  onClick={() => setDropdown(!dropdown)}
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/5 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  {userData?.photoURL ? (
                    <img
                      src={userData.photoURL}
                      alt={userData.name}
                      className="h-full w-full rounded-full object-cover"
                    />
                  ) : (
                    firstLetter
                  )}
                </button>

                {dropdown && (
                  <div className="absolute right-0 top-16 w-52 rounded-2xl border border-white/10 bg-black/90 p-3 text-white shadow-2xl backdrop-blur-xl">
                    <div className="mb-3 border-b border-white/10 pb-3">
                      <p className="text-sm font-semibold">{userData.name}</p>
                      <p className="text-xs text-white/60">{userData.email}</p>
                    </div>

                    <div className="flex flex-col gap-2">
                      <button
                        onClick={() => {
                          navigate("/profile");
                          setDropdown(false);
                        }}
                        className="rounded-xl px-3 py-2 text-left text-sm transition hover:bg-white/10"
                      >
                        My Profile
                      </button>

                      <button
                        onClick={() => {
                          navigate("/courses");
                          setDropdown(false);
                        }}
                        className="rounded-xl px-3 py-2 text-left text-sm transition hover:bg-white/10"
                      >
                        My Courses
                      </button>

                      {userData.role === "educator" && (
                        <button
                          onClick={() => {
                            navigate("/dashboard");
                            setDropdown(false);
                          }}
                          className="rounded-xl px-3 py-2 text-left text-sm transition hover:bg-white/10"
                        >
                          Dashboard
                        </button>
                      )}

                      <button
                        onClick={handleLogout}
                        className="rounded-xl px-3 py-2 text-left text-sm text-red-300 transition hover:bg-red-500/10"
                      >
                        Logout
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          <div className="md:hidden">
            <button
              onClick={() => setOpen(true)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white transition hover:bg-white/10"
            >
              <FaBars size={18} />
            </button>
          </div>
        </div>
      </div>

      {open && (
        <div className="fixed inset-0 z-[60] bg-black/55 backdrop-blur-sm">
          <div className="fixed bottom-3 right-3 top-3 w-[16.75rem] rounded-[24px] border border-white/10 bg-black/95 p-4 text-white shadow-2xl sm:w-[18rem] sm:rounded-[28px] sm:p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img
                  src={logo}
                  alt="Virtual Courses logo"
                  className="h-12 w-12 rounded-full border border-white/10 bg-white object-cover"
                />
                <div>
                  <p className="text-sm font-semibold">Virtual Courses</p>
                  <p className="text-xs text-white/50">Learn without limits</p>
                </div>
              </div>

              <button
                onClick={() => setOpen(false)}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 transition hover:bg-white/10"
              >
                <FaTimes size={18} />
              </button>
            </div>

            {userData && (
              <div className="mt-8 flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-base font-bold text-black">
                  {userData?.photoURL ? (
                    <img
                      src={userData.photoURL}
                      alt={userData.name}
                      className="h-full w-full rounded-full object-cover"
                    />
                  ) : (
                    firstLetter
                  )}
                </div>
                <div>
                  <p className="text-sm font-semibold">{userData.name}</p>
                  <p className="text-xs text-white/55">{userData.email}</p>
                </div>
              </div>
            )}

            <div className="mt-8 flex flex-col gap-3">
              {!userData ? (
                <button
                  onClick={() => {
                    navigate("/login");
                    setOpen(false);
                  }}
                  className="rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-black transition hover:bg-white/95"
                >
                  Login
                </button>
              ) : (
                <>
                  <button
                    onClick={() => {
                      navigate("/profile");
                      setOpen(false);
                    }}
                    className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-left text-sm transition hover:bg-white/10"
                  >
                    My Profile
                  </button>

                  <button
                    onClick={() => {
                      navigate("/courses");
                      setOpen(false);
                    }}
                    className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-left text-sm transition hover:bg-white/10"
                  >
                    My Courses
                  </button>

                  {userData.role === "educator" && (
                    <button
                      onClick={() => {
                        navigate("/dashboard");
                        setOpen(false);
                      }}
                      className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-left text-sm transition hover:bg-white/10"
                    >
                      Dashboard
                    </button>
                  )}

                  <button
                    onClick={handleLogout}
                    className="rounded-2xl border border-red-400/30 bg-red-500/5 px-4 py-3 text-left text-sm text-red-300 transition hover:bg-red-500/10"
                  >
                    Logout
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default Navbar;
