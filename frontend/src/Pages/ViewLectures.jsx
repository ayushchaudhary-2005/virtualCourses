import axios from "axios";
import React, { useEffect, useMemo, useState } from "react";
import { FaArrowLeftLong, FaCirclePlay, FaLock } from "react-icons/fa6";
import { useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { serverURL } from "../App";
import { getMediaUrl } from "../utils/media";

function ViewLectures() {
  const navigate = useNavigate();
  const { courseId } = useParams();
  const { courseData } = useSelector((state) => state.course);
  const { userData } = useSelector((state) => state.user);

  const [course, setCourse] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [selectedLectureId, setSelectedLectureId] = useState(null);

  const matchedCourse = Array.isArray(courseData)
    ? courseData.find((item) => String(item?._id) === String(courseId))
    : null;

  useEffect(() => {
    let ignore = false;

    if (matchedCourse) {
      setCourse(matchedCourse);
      setHasError(false);
      setIsLoading(false);
    }

    const fetchCourse = async () => {
      try {
        if (!matchedCourse) {
          setIsLoading(true);
        }

        setHasError(false);
        const result = await axios.get(`${serverURL}/api/course/getpublished/${courseId}`);

        if (!ignore) {
          setCourse(result.data);
        }
      } catch (error) {
        console.log(error);

        if (!ignore) {
          setCourse(null);
          setHasError(true);
        }
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    };

    fetchCourse();

    return () => {
      ignore = true;
    };
  }, [courseId, matchedCourse]);

  const lectures = useMemo(
    () => (Array.isArray(course?.lectures) ? course.lectures : []),
    [course?.lectures]
  );

  useEffect(() => {
    if (lectures.length === 0) {
      setSelectedLectureId(null);
      return;
    }

    setSelectedLectureId((currentId) => {
      const currentStillExists = lectures.some(
        (lecture) => String(lecture?._id) === String(currentId)
      );

      if (currentStillExists) {
        return currentId;
      }

      return lectures[0]?._id || null;
    });
  }, [lectures]);

  const creator = course?.creator || null;
  const creatorImageUrl = getMediaUrl(creator?.photoURL);
  const creatorInitial = creator?.name?.trim()?.charAt(0)?.toUpperCase() || "E";
  const courseThumbnailUrl = getMediaUrl(course?.thumbNail, course?.updatedAt);
  const selectedLecture =
    lectures.find((lecture) => String(lecture?._id) === String(selectedLectureId)) || null;
  const selectedLectureVideoUrl = selectedLecture?.videoUrl
    ? getMediaUrl(selectedLecture.videoUrl, selectedLecture.updatedAt)
    : "";
  const numericPrice = Number(course?.price);
  const isFree = !Number.isFinite(numericPrice) || numericPrice <= 0;
  const enrolledCourses = userData?.enrolledCourses || userData?.enorlledCourses || [];
  const isCreator = String(creator?._id) === String(userData?._id);
  const isEnrolled = enrolledCourses.some(
    (item) => String(item?._id || item) === String(courseId)
  );
  const isListedInCourse = Array.isArray(course?.enrolledStudents)
    ? course.enrolledStudents.some((item) => String(item?._id || item) === String(userData?._id))
    : false;
  const canAccessAllLectures = isFree || isEnrolled || isListedInCourse || isCreator;

  const handleLectureSelect = (lecture) => {
    const canOpenLecture = canAccessAllLectures || lecture?.isPreviewFree;

    if (!canOpenLecture) {
      return;
    }

    setSelectedLectureId(lecture?._id || null);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#f5f5f5] px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl rounded-[2rem] bg-white p-8 text-center shadow-[0_16px_44px_rgba(15,23,42,0.08)]">
          <p className="text-lg font-semibold text-black">Loading lectures...</p>
        </div>
      </div>
    );
  }

  if (hasError || !course) {
    return (
      <div className="min-h-screen bg-[#f5f5f5] px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl rounded-[2rem] bg-white p-8 text-center shadow-[0_16px_44px_rgba(15,23,42,0.08)]">
          <p className="text-lg font-semibold text-black">Course lectures not found.</p>
          <button
            type="button"
            onClick={() => navigate("/all-courses")}
            className="mt-5 rounded-xl bg-black px-6 py-3 text-sm font-semibold text-white"
          >
            Back to courses
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f5f5f5] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.45fr)_360px]">
          <section className="rounded-[2rem] border border-black/5 bg-white p-6 shadow-[0_16px_44px_rgba(15,23,42,0.08)] sm:p-8">
            <button
              type="button"
              onClick={() => navigate(`/viewcourse/${courseId}`)}
              className="inline-flex items-center gap-3 text-xl font-bold text-black transition hover:text-black/70 sm:text-2xl"
            >
              <FaArrowLeftLong className="text-lg" />
              <span>{course?.title || "Course lectures"}</span>
            </button>

            <p className="mt-3 text-sm font-medium text-black/55 sm:text-base">
              Category: {course?.category || "Uncategorized"}
              <span className="mx-3 text-black/20">|</span>
              Level: {course?.level || "Not specified"}
            </p>

            <div className="mt-6 overflow-hidden rounded-[1.6rem] bg-[#f3f4f6]">
              {selectedLectureVideoUrl ? (
                <video
                  key={selectedLecture?._id}
                  src={selectedLectureVideoUrl}
                  controls
                  preload="metadata"
                  poster={courseThumbnailUrl || undefined}
                  className="h-[260px] w-full bg-black object-cover sm:h-[360px] lg:h-[540px]"
                />
              ) : courseThumbnailUrl ? (
                <img
                  src={courseThumbnailUrl}
                  alt={course?.title || "Course thumbnail"}
                  className="h-[260px] w-full object-cover sm:h-[360px] lg:h-[540px]"
                />
              ) : (
                <div className="flex h-[260px] items-center justify-center bg-[linear-gradient(135deg,#f3f4f6_0%,#e5e7eb_100%)] px-6 text-center text-base font-medium text-black/45 sm:h-[360px] lg:h-[540px]">
                  No lecture video available yet.
                </div>
              )}
            </div>

            <div className="mt-5">
              <h2 className="text-2xl font-bold text-black">
                {selectedLecture?.lectureTitle || "Select a lecture"}
              </h2>
              {!canAccessAllLectures && (
                <p className="mt-2 text-sm text-black/55">
                  Only free preview lectures are available for this course right now.
                </p>
              )}
            </div>
          </section>

          <aside className="rounded-[2rem] border border-black/5 bg-white p-6 shadow-[0_16px_44px_rgba(15,23,42,0.08)]">
            <h2 className="text-2xl font-bold text-black">All Lectures</h2>

            <div className="mt-5 space-y-3">
              {lectures.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-black/10 px-4 py-5 text-sm text-black/50">
                  No lectures added yet.
                </div>
              ) : (
                lectures.map((lecture) => {
                  const isActive = String(lecture?._id) === String(selectedLectureId);
                  const isLocked = !canAccessAllLectures && !lecture?.isPreviewFree;

                  return (
                    <button
                      key={lecture?._id}
                      type="button"
                      disabled={isLocked}
                      onClick={() => handleLectureSelect(lecture)}
                      className={`flex w-full items-center justify-between gap-3 rounded-2xl border px-4 py-4 text-left text-base font-semibold transition ${
                        isLocked
                          ? "cursor-not-allowed border-black/10 bg-black/[0.03] text-black/35"
                          : isActive
                            ? "border-black/10 bg-[#eef0f3] text-black"
                            : "border-black/10 bg-white text-black hover:bg-[#f8fafc]"
                      }`}
                    >
                      <span className="min-w-0 truncate">
                        {lecture?.lectureTitle || "Untitled Lecture"}
                      </span>
                      <span className="shrink-0 text-lg">
                        {isLocked ? <FaLock /> : <FaCirclePlay />}
                      </span>
                    </button>
                  );
                })
              )}
            </div>

            <div className="my-6 h-px bg-black/10" />

            <div>
              <p className="text-xl font-bold text-black">Instructor</p>

              <div className="mt-4 flex items-center gap-4">
                {creatorImageUrl ? (
                  <img
                    src={creatorImageUrl}
                    alt={creator?.name || "Educator"}
                    className="h-16 w-16 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-black text-xl font-bold text-white">
                    {creatorInitial}
                  </div>
                )}

                <div className="min-w-0">
                  <p className="truncate text-lg font-semibold text-black">
                    {creator?.name || "Educator"}
                  </p>
                  <p className="truncate text-sm text-black/55">
                    {creator?.description?.trim() || "Course educator"}
                  </p>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

export default ViewLectures;
