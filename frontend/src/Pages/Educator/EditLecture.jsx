import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { FaArrowLeftLong } from "react-icons/fa6";
import axios from "axios";
import { toast } from "react-toastify";
import { useDispatch, useSelector } from "react-redux";
import { serverURL } from "../../App";
import useCourseLecture from "../../customHooks/getCourseLecture";
import {
  bumpLectureRefresh,
  setLectureCourseData,
  setLectureData,
} from "../../redux/lectureSlice";

function EditLecture() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const fileInputRef = useRef(null);
  const { courseId, lectureId } = useParams();
  const { lectureData, lectureCourseData } = useSelector((state) => state.lecture);
  const [lectureTitle, setLectureTitle] = useState("");
  const [isPreviewFree, setIsPreviewFree] = useState(false);
  const [videoFile, setVideoFile] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);

  useCourseLecture(courseId);

  const lectures = Array.isArray(lectureData) ? lectureData : [];
  const currentLecture = useMemo(
    () => lectures.find((lecture) => String(lecture?._id) === String(lectureId)),
    [lectureId, lectures]
  );

  useEffect(() => {
    if (currentLecture) {
      setLectureTitle(currentLecture.lectureTitle || "");
      setIsPreviewFree(Boolean(currentLecture.isPreviewFree));
      setVideoFile(null);
    }
  }, [currentLecture]);

  const handleBack = () => {
    navigate(`/createlecture/${courseId}`);
  };

  const handleVideoChange = (event) => {
    const selectedFile = event.target.files?.[0] || null;

    if (selectedFile && selectedFile.size > 100 * 1024 * 1024) {
      toast.error("Video must be 100 MB or smaller. Please compress the video and try again.");
      event.target.value = "";
      setVideoFile(null);
      return;
    }

    setVideoFile(selectedFile);
  };

  const handleUpdateLecture = async (event) => {
    event.preventDefault();

    if (!courseId || !lectureId) {
      toast.error("Lecture details are missing");
      return;
    }

    const trimmedTitle = lectureTitle.trim();

    if (!trimmedTitle) {
      toast.error("Lecture title is required");
      return;
    }

    setIsSaving(true);

    try {
      const payload = new FormData();
      payload.append("lectureTitle", trimmedTitle);
      payload.append("isPreviewFree", String(isPreviewFree));

      if (videoFile) {
        payload.append("videoUrl", videoFile);
      }

      const result = await axios.post(`${serverURL}/api/course/editlecture/${lectureId}`, payload, {
        withCredentials: true,
      });
      const updatedLecture = result.data;

      dispatch(
        setLectureData(
          lectures.map((lecture) =>
            String(lecture?._id) === String(lectureId)
              ? { ...lecture, ...updatedLecture }
              : lecture
          )
        )
      );
      dispatch(
        setLectureCourseData(
          lectureCourseData
            ? {
                ...lectureCourseData,
                lectures: lectures.map((lecture) =>
                  String(lecture?._id) === String(lectureId)
                    ? { ...lecture, ...updatedLecture }
                    : lecture
                ),
              }
            : null
        )
      );
      dispatch(bumpLectureRefresh());
      toast.success("Lecture updated successfully");
      navigate(`/createlecture/${courseId}`);
    } catch (error) {
      console.log(error);
      toast.error(error?.response?.data?.message || "Failed to update lecture");
    } finally {
      setIsSaving(false);
    }
  };

  const handleRemoveLecture = async () => {
    if (!lectureId || !courseId) {
      toast.error("Lecture details are missing");
      return;
    }

    const shouldRemove = window.confirm(
      "Are you sure you want to remove this lecture? This action cannot be undone."
    );

    if (!shouldRemove) {
      return;
    }

    setIsRemoving(true);

    try {
      const result = await axios.delete(`${serverURL}/api/course/removelecture/${lectureId}`, {
        withCredentials: true,
      });

      dispatch(
        setLectureData(
          lectures.filter((lecture) => String(lecture?._id) !== String(lectureId))
        )
      );
      dispatch(
        setLectureCourseData(
          lectureCourseData
            ? {
                ...lectureCourseData,
                lectures: lectures.filter(
                  (lecture) => String(lecture?._id) !== String(lectureId)
                ),
              }
            : null
        )
      );
      dispatch(bumpLectureRefresh());
      toast.success(result.data?.message || "Lecture removed successfully");
      navigate(`/createlecture/${courseId}`);
    } catch (error) {
      console.log(error);
      toast.error(error?.response?.data?.message || "Failed to remove lecture");
    } finally {
      setIsRemoving(false);
    }
  };

  const selectedFileLabel = videoFile
    ? videoFile.name
    : currentLecture?.videoUrl
      ? "Current video uploaded"
      : "No file chosen";

  const isCurrentCourseLoaded = String(lectureCourseData?._id) === String(courseId);
  const isLoadingLecture = !isCurrentCourseLoaded;
  const isBusy = isSaving || isRemoving;

  return (
    <div className="min-h-screen bg-[#f3f5f7] px-4 py-8 sm:px-6 sm:py-10">
      <div className="mx-auto max-w-5xl rounded-[1.75rem] bg-white p-6 shadow-[0_18px_45px_rgba(15,23,42,0.08)] sm:p-8 md:p-10">
        <div className="mb-8 flex items-center gap-3 text-[#111827]">
          <button
            type="button"
            onClick={handleBack}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full text-2xl transition hover:bg-black/5"
            aria-label="Back to lectures"
          >
            <FaArrowLeftLong />
          </button>

          <h1 className="text-3xl font-bold tracking-tight sm:text-[2.3rem]">
            Update Your Lecture
          </h1>
        </div>

        {isLoadingLecture ? (
          <div className="rounded-xl border border-dashed border-black/10 bg-[#fafafa] px-4 py-10 text-center text-sm text-[#6b7280]">
            Loading lecture details...
          </div>
        ) : !currentLecture ? (
          <div className="rounded-xl border border-dashed border-[#fecaca] bg-[#fef2f2] px-4 py-10 text-center text-sm text-[#b91c1c]">
            Lecture not found for this course.
          </div>
        ) : (
          <form onSubmit={handleUpdateLecture} className="space-y-7">
            <button
              type="button"
              onClick={handleRemoveLecture}
              disabled={isBusy}
              className="inline-flex h-12 items-center justify-center rounded-xl bg-[#dc2626] px-6 text-base font-semibold text-white transition hover:bg-[#b91c1c] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isRemoving ? "Removing..." : "Remove Lecture"}
            </button>

            <div>
              <label className="mb-3 block text-lg font-semibold text-[#111827]">
                Title
              </label>
              <input
                type="text"
                value={lectureTitle}
                onChange={(event) => setLectureTitle(event.target.value)}
                placeholder="Lecture title"
                className="h-14 w-full rounded-xl border border-black/10 bg-white px-5 text-base text-[#111827] outline-none transition focus:border-black"
              />
            </div>

            <div>
              <label className="mb-3 block text-lg font-semibold text-[#111827]">
                Video *
              </label>

              <input
                ref={fileInputRef}
                type="file"
                accept="video/*"
                onChange={handleVideoChange}
                className="hidden"
              />

              <div className="flex min-h-16 flex-col gap-3 rounded-xl border border-black/10 bg-white p-3 sm:min-h-14 sm:flex-row sm:items-center">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex h-11 shrink-0 items-center justify-center rounded-lg bg-[#334155] px-5 text-base font-semibold text-white transition hover:bg-[#1e293b]"
                >
                  Choose File
                </button>

                <p className="truncate text-base text-[#111827]">
                  {selectedFileLabel}
                </p>
              </div>
            </div>

            <label className="flex items-center gap-3 text-base font-medium text-[#374151]">
              <input
                type="checkbox"
                checked={isPreviewFree}
                onChange={(event) => setIsPreviewFree(event.target.checked)}
                className="h-6 w-6 rounded border border-black/20 accent-black"
              />
              Is this video FREE
            </label>

            <button
              type="submit"
              disabled={isBusy}
              className="inline-flex h-14 w-full items-center justify-center rounded-xl bg-black text-lg font-semibold text-white transition hover:bg-[#1f1f1f] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSaving ? "Updating..." : "Update Lecture"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default EditLecture;
