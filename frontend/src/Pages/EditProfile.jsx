import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { FaArrowLeftLong } from "react-icons/fa6";
import axios from "axios";
import { toast } from "react-toastify";
import { serverURL } from "../App";
import { setUserData } from "../redux/userSlice";

const EditProfile = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { userData } = useSelector((state) => state.user);

  const [name, setName] = useState(userData?.name || "");
  const [description, setDescription] = useState(userData?.description || "");
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(userData?.photoURL || "");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setName(userData?.name || "");
    setDescription(userData?.description || "");
    setPreviewUrl(userData?.photoURL || "");
  }, [userData]);

  useEffect(() => {
    if (!selectedFile) {
      return undefined;
    }

    const objectUrl = URL.createObjectURL(selectedFile);
    setPreviewUrl(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [selectedFile]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) {
      return;
    }
    setSelectedFile(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      const formData = new FormData();
      formData.append("name", name.trim());
      formData.append("description", description.trim());

      if (selectedFile) {
        formData.append("photoUrl", selectedFile);
      }

      const result = await axios.post(serverURL + "/api/user/profile", formData, {
        withCredentials: true,
      });

      dispatch(setUserData(result.data));
      toast.success("Profile updated successfully");
      navigate("/profile");
    } catch (error) {
      toast.error(error.response?.data?.message || "Profile update failed");
    } finally {
      setLoading(false);
    }
  };

  const firstLetter = name?.charAt(0)?.toUpperCase() || "U";

  return (
    <div className="min-h-screen bg-[#f3f5f7] px-4 py-6 sm:px-6">
      <div className="mx-auto flex min-h-[88vh] w-full max-w-4xl items-center justify-center">
        <form
          onSubmit={handleSubmit}
          className="w-full max-w-2xl rounded-[2rem] bg-white p-5 shadow-[0_18px_45px_rgba(15,23,42,0.08)] sm:p-8"
        >
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => navigate("/profile")}
              className="flex h-11 w-11 items-center justify-center rounded-full text-2xl text-black transition hover:bg-black/5"
              aria-label="Go back to profile"
            >
              <FaArrowLeftLong />
            </button>

            <h1 className="pr-11 text-3xl font-bold text-[#1f2937] sm:text-4xl">
              Edit Profile
            </h1>
          </div>

          <div className="mt-6 flex justify-center">
            {previewUrl ? (
              <img
                src={previewUrl}
                alt={name || "Profile preview"}
                className="h-24 w-24 rounded-full border-4 border-black object-cover sm:h-28 sm:w-28"
              />
            ) : (
              <div className="flex h-24 w-24 items-center justify-center rounded-full border-4 border-black bg-black text-3xl font-semibold text-white sm:h-28 sm:w-28">
                {firstLetter}
              </div>
            )}
          </div>

          <div className="mt-8 space-y-5">
            <div>
              <label className="mb-2 block text-sm font-semibold text-[#4b5563]">
                Select Avatar
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="block w-full rounded-xl border border-black/35 px-3 py-3 text-sm text-[#1f2937] file:mr-4 file:rounded-md file:border-0 file:bg-black file:px-4 file:py-2 file:text-sm file:font-medium file:text-white hover:file:bg-[#1f1f1f]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-[#4b5563]">
                Full Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-black/70 px-4 py-3 text-base text-[#1f2937] outline-none transition focus:border-black"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-[#4b5563]">
                Email
              </label>
              <input
                type="email"
                value={userData?.email || ""}
                disabled
                className="w-full rounded-xl border border-[#e5e7eb] bg-[#f3f4f6] px-4 py-3 text-base text-[#6b7280] outline-none"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-[#4b5563]">
                Description
              </label>
              <textarea
                rows="4"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Tell us about yourself"
                className="w-full resize-none rounded-xl border border-[#e5e7eb] px-4 py-3 text-base text-[#1f2937] outline-none transition focus:border-black"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-8 w-full rounded-xl bg-black px-6 py-3 text-base font-semibold text-white transition hover:bg-[#1f1f1f] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {loading ? "Saving..." : "Save Changes"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default EditProfile;
