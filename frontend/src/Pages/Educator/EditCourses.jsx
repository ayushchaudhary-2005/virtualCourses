import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { FaArrowLeftLong } from "react-icons/fa6";
import { FiEdit3, FiImage } from "react-icons/fi";
import axios from "axios";
import { toast } from "react-toastify";
import { serverURL } from "../../App";
import { getMediaUrl } from "../../utils/media";
import { useDispatch } from "react-redux";
import { bumpCourseRefresh } from "../../redux/courseSlice";

const categoryOptions = [
  { value: "", label: "Select Category" },
  { value: "App Development", label: "App Development" },
  { value: "AI/ML", label: "AI/ML" },
  { value: "AI Tools", label: "AI Tools" },
  { value: "Data Science", label: "Data Science" },
  { value: "Data Analytics", label: "Data Analytics" },
  { value: "Ethical Hacking", label: "Ethical Hacking" },
  { value: "UI UX Designing", label: "UI UX Designing" },
  { value: "Web Development", label: "Web Development" },
  { value: "Others", label: "Others" },
];

const levelOptions = [
  { value: "", label: "Select Level" },
  { value: "Beginner", label: "Beginner" },
  { value: "Intermediate", label: "Intermediate" },
  { value: "Advance", label: "Advance" },
];

const initialFormData = {
  title: "",
  subTitle: "",
  description: "",
  category: "",
  level: "",
  price: "",
  isPublished: false,
};

const getErrorMessage = (error, fallbackMessage) =>
  error?.response?.data?.message || fallbackMessage;

function EditCourse() {
  const navigate = useNavigate();
  const { courseId } = useParams();
  const fileInputRef = useRef(null);
  const previewUrlRef = useRef("");
  let dispatch = useDispatch();

  const [formData, setFormData] = useState(initialFormData);
  const [thumbnailFile, setThumbnailFile] = useState(null);
  const [thumbnailPreview, setThumbnailPreview] = useState("");
  const [isLoadingCourse, setIsLoadingCourse] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);

  const updatePreview = (previewSource) => {
    if (previewUrlRef.current?.startsWith("blob:")) {
      URL.revokeObjectURL(previewUrlRef.current);
    }

    previewUrlRef.current = previewSource || "";
    setThumbnailPreview(previewSource || "");
  };

  const syncCourseState = (course) => {
    const nextState = {
      title: course?.title || "",
      subTitle: course?.subTitle || "",
      description: course?.description || "",
      category: course?.category || "",
      level: course?.level || "",
      price:
        course?.price === 0 || course?.price
          ? String(course.price)
          : "",
      isPublished: Boolean(course?.isPublished),
    };

    setFormData(nextState);
    setThumbnailFile(null);
    updatePreview(getMediaUrl(course?.thumbNail, course?.updatedAt));
  };

  useEffect(() => {
    const fetchCourse = async () => {
      setIsLoadingCourse(true);

      try {
        const result = await axios.get(`${serverURL}/api/course/getcourse/${courseId}`, {
          withCredentials: true,
        });

        syncCourseState(result.data);
      } catch (error) {
        toast.error(getErrorMessage(error, "Failed to load course details"));
        navigate("/courses");
      } finally {
        setIsLoadingCourse(false);
      }
    };

    if (courseId) {
      fetchCourse();
    }

    return () => {
      if (previewUrlRef.current?.startsWith("blob:")) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
    };
  }, [courseId, navigate]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleThumbnailChange = (event) => {
    const selectedFile = event.target.files?.[0];

    if (!selectedFile) {
      return;
    }

    setThumbnailFile(selectedFile);
    updatePreview(URL.createObjectURL(selectedFile));
  };

  const buildPayload = (overrides = {}, includeThumbnail = true) => {
    const nextData = { ...formData, ...overrides };
    const payload = new FormData();

    payload.append("title", nextData.title.trim());
    payload.append("subTitle", nextData.subTitle.trim());
    payload.append("description", nextData.description.trim());
    payload.append("category", nextData.category);
    payload.append("price", nextData.price === "" ? "0" : String(nextData.price).trim());
    payload.append("isPublished", String(Boolean(nextData.isPublished)));

    if (nextData.level) {
      payload.append("level", nextData.level);
    }

    if (includeThumbnail && thumbnailFile) {
      payload.append("thumbnail", thumbnailFile);
    }

    return payload;
  };

  const saveCourse = async ({ overrides = {}, successMessage, savingStateSetter }) => {
    const title = (overrides.title ?? formData.title).trim();
    const category = overrides.category ?? formData.category;

    if (!title || !category) {
      toast.error("Title and category are required");
      return null;
    }

    savingStateSetter(true);

    try {
      const result = await axios.post(
        `${serverURL}/api/course/editcourse/${courseId}`,
        buildPayload(overrides),
        {
          withCredentials: true,
        }
      );

      syncCourseState(result.data);
      dispatch(bumpCourseRefresh());
      toast.success(successMessage);
      return result.data;
    } catch (error) {
      toast.error(getErrorMessage(error, "Failed to update course"));
      return null;
    } finally {
      savingStateSetter(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const updatedCourse = await saveCourse({
      successMessage: "Course updated successfully",
      savingStateSetter: setIsSaving,
    });

    if (updatedCourse) {
      navigate("/courses");
    }
  };

  const handlePublishToggle = async () => {
    const nextPublishedState = !formData.isPublished;

    await saveCourse({
      overrides: { isPublished: nextPublishedState },
      successMessage: nextPublishedState
        ? "Course published successfully"
        : "Course moved back to draft",
      savingStateSetter: setIsPublishing,
    });
  };

  const handleRemoveCourse = async () => {
    const shouldRemove = window.confirm(
      "Are you sure you want to remove this course? This action cannot be undone."
    );

    if (!shouldRemove) {
      return;
    }

    setIsRemoving(true);

    try {
      await axios.delete(`${serverURL}/api/course/remove/${courseId}`, {
        withCredentials: true,
      });
      dispatch(bumpCourseRefresh());

      toast.success("Course removed successfully");
      navigate("/courses");
    } catch (error) {
      toast.error(getErrorMessage(error, "Failed to remove course"));
    } finally {
      setIsRemoving(false);
    }
  };

  const handleCancel = () => {
    navigate("/courses");
  };

  const handleLecturePage = () => {
    if (!courseId) {
      toast.error("Course id is missing");
      return;
    }

    navigate(`/createlecture/${courseId}`);
  };

  const isBusy = isLoadingCourse || isSaving || isPublishing || isRemoving;
  const publishButtonLabel = formData.isPublished ? "Move to Draft" : "Click to Publish";

  return (
    <div className="min-h-screen bg-[#f3f5f7] px-3 py-4 sm:px-6 sm:py-8">
      <div className="mx-auto max-w-6xl rounded-[1.5rem] bg-white p-4 shadow-[0_18px_45px_rgba(15,23,42,0.08)] sm:rounded-[1.75rem] sm:p-8">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3 text-[#111827] sm:items-center">
            <button
              onClick={() => navigate(-1)}
              className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-2xl transition hover:bg-black/5 sm:mt-0"
              aria-label="Go back"
            >
              <FaArrowLeftLong />
            </button>
            <h1 className="max-w-[18ch] text-lg font-bold tracking-tight sm:max-w-none sm:text-[2rem]">
              Add detail information regarding course
            </h1>
          </div>

          <button
            type="button"
            onClick={handleLecturePage}
            disabled={isBusy}
            className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-black px-5 text-sm font-semibold text-white transition hover:bg-[#1f1f1f] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            Go to lectures page
          </button>
        </div>

        <div className="space-y-6">
          <div>
            <h2 className="text-lg font-semibold text-[#111827]">
              Basic Course Information
            </h2>

            <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <button
                type="button"
                onClick={handlePublishToggle}
                disabled={isBusy}
                className={`inline-flex h-11 w-full items-center justify-center rounded-lg px-5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto ${
                  formData.isPublished
                    ? "border border-[#f5c2c7] bg-[#fee2e2] text-[#b91c1c]"
                    : "border border-[#9ee6b3] bg-[#dcfce7] text-[#166534]"
                }`}
              >
                {isPublishing
                  ? formData.isPublished
                    ? "Updating..."
                    : "Publishing..."
                  : publishButtonLabel}
              </button>

              <button
                type="button"
                onClick={handleRemoveCourse}
                disabled={isBusy}
                className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-[#dc2626] px-5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                {isRemoving ? "Removing..." : "Remove Course"}
              </button>
            </div>
          </div>

          {isLoadingCourse ? (
            <div className="rounded-xl border border-dashed border-black/10 bg-[#fafafa] px-4 py-10 text-center text-sm text-[#6b7280]">
              Loading course details...
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#111827]">
                  Title
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="Course Title"
                  className="h-12 w-full rounded-lg border border-black/20 bg-white px-4 text-base text-[#111827] outline-none transition focus:border-black"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#111827]">
                  Subtitle
                </label>
                <input
                  type="text"
                  name="subTitle"
                  value={formData.subTitle}
                  onChange={handleChange}
                  placeholder="Subtitle"
                  className="h-12 w-full rounded-lg border border-black/20 bg-white px-4 text-base text-[#111827] outline-none transition focus:border-black"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#111827]">
                  Description
                </label>
                <textarea
                  rows="5"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Course description"
                  className="w-full rounded-lg border border-black/20 bg-white px-4 py-3 text-base text-[#111827] outline-none transition focus:border-black"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#111827]">
                    Category
                  </label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    className="h-12 w-full rounded-lg border border-black/20 bg-white px-4 text-base text-[#111827] outline-none transition focus:border-black"
                  >
                    {categoryOptions.map((option) => (
                      <option key={option.value || "placeholder"} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#111827]">
                    Course Level
                  </label>
                  <select
                    name="level"
                    value={formData.level}
                    onChange={handleChange}
                    className="h-12 w-full rounded-lg border border-black/20 bg-white px-4 text-base text-[#111827] outline-none transition focus:border-black"
                  >
                    {levelOptions.map((option) => (
                      <option key={option.value || "placeholder"} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#111827]">
                    Price (INR)
                  </label>
                  <input
                    type="number"
                    min="0"
                    name="price"
                    value={formData.price}
                    onChange={handleChange}
                    placeholder="0"
                    className="h-12 w-full rounded-lg border border-black/20 bg-white px-4 text-base text-[#111827] outline-none transition focus:border-black"
                  />
                </div>
              </div>

              <div>
                <label className="mb-3 block text-sm font-semibold text-[#111827]">
                  Course Thumbnail
                </label>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleThumbnailChange}
                  className="hidden"
                />

                <div className="relative flex h-[180px] w-full max-w-[190px] items-center justify-center overflow-hidden rounded-lg border border-black/20 bg-white text-[#111827] sm:h-[190px]">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute right-3 top-3 z-10 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-lg shadow-sm transition hover:bg-black/5"
                    aria-label="Edit thumbnail"
                  >
                    <FiEdit3 />
                  </button>

                  {thumbnailPreview ? (
                    <img
                      src={thumbnailPreview}
                      alt="Course thumbnail preview"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-[92px] w-[92px] items-center justify-center rounded-2xl border-[3px] border-black text-[3rem] sm:h-[110px] sm:w-[110px] sm:text-[3.5rem]">
                      <FiImage />
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="mt-3 inline-flex text-sm font-semibold text-[#111827] underline underline-offset-4"
                >
                  Choose another thumbnail
                </button>
              </div>

              <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center">
                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={isBusy}
                  className="inline-flex h-11 w-full items-center justify-center rounded-lg border border-black/20 bg-white px-6 text-sm font-semibold text-[#111827] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isBusy}
                  className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-black px-8 text-sm font-semibold text-white transition hover:bg-[#1f1f1f] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                >
                  {isSaving ? "Saving..." : "Save"}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default EditCourse;
