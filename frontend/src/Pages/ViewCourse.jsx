import axios from "axios";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { FaCheckSquare, FaLock, FaPlay, FaStar } from "react-icons/fa";
import { FaArrowLeftLong } from "react-icons/fa6";
import { useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { serverURL } from "../App";
import { getMediaUrl } from "../utils/media";
import { toast } from "react-toastify";

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

function ViewCourse() {
  const navigate = useNavigate();
  const { courseId } = useParams();
  const { courseData } = useSelector((state) => state.course);
  const [course, setCourse] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [selectedLectureId, setSelectedLectureId] = useState(null);
  const [hasStartedPreview, setHasStartedPreview] = useState(false);
  const videoRef = useRef(null);
  const {userData} = useSelector(state=>state.user);
  const [isEnrolled,setIsEnrolled] = useState(false);
  const enrolledCourses = userData?.enrolledCourses || userData?.enorlledCourses || [];

  const matchedCourse = Array.isArray(courseData)
    ? courseData.find((item) => String(item?._id) === String(courseId))
    : null;


  useEffect(() => {
    const userCourses = userData?.enrolledCourses || userData?.enorlledCourses || [];

    const enrolledFromUser = userCourses.some(
      (c) => String(c?._id || c) === String(courseId)
    );

  const enrolledFromCourse = course?.enrolledStudents?.some(
    (id) => String(id?._id || id) === String(userData?._id)
  );

  setIsEnrolled(enrolledFromUser || enrolledFromCourse);
}, [courseId, userData, course]);


    const handleEnroll = async (courseId,userId) => {
      try{
        const orderData = await axios.post(serverURL+"/api/order/razorpay-order",{courseId,userId},{withCredentials:true});
        console.log(orderData.data);
        const options = {
          key: import.meta.env.VITE_RAZORPAY_API_KEY,
          amount: orderData.data.amount,
          currency: "INR",
          name: "VIRTUAL COURSES",
          description: "COURSE ENROLLMENT PAYMENT",
          order_id: orderData.data.id,
          handler: async function (response) {
          console.log("RazorPay Response", response);
          try {
            const verifyPayment = await axios.post(serverURL + "/api/order/verifypayment",{
          ...response,courseId,userId,},{ withCredentials: true });
          setIsEnrolled(true);
          
          toast.success(verifyPayment.data.message);
        } 
        catch (error) {
          toast.error(
            error?.response?.data?.message || error.message || "Payment verification failed"
          ); 
        }
        },
        };
        const rzp = new window.Razorpay(options);
        rzp.open();


      }
      catch(error){
        toast.error(
          error?.response?.data?.message || error.message || "Enrollment failed"
        );

      }

    }


  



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

  const numericPrice = Number(course?.price);
  const isFree = !Number.isFinite(numericPrice) || numericPrice <= 0;
  const currentPriceLabel = isFree ? "Free" : currencyFormatter.format(numericPrice);
  const originalPriceLabel = isFree
    ? ""
    : currencyFormatter.format(numericPrice * 3);
  const subTitle =
    course?.subTitle?.trim() || "Start learning with this course today.";
  const thumbnailUrl = getMediaUrl(course?.thumbNail, course?.updatedAt);
  const creator = course?.creator || null;
  const creatorImageUrl = getMediaUrl(creator?.photoURL);
  const creatorInitial = creator?.name?.trim()?.charAt(0)?.toUpperCase() || "E";
  const lectures = useMemo(
    () => (Array.isArray(course?.lectures) ? course.lectures : []),
    [course?.lectures]
  );
  const otherPublishedCourses = useMemo(() => {
    if (!Array.isArray(courseData) || !creator?._id) {
      return [];
    }

    return courseData.filter((item) => {
      const isSameCreator =
        String(item?.creator?._id || item?.creator) === String(creator._id);
      const isDifferentCourse = String(item?._id) !== String(courseId);
      const isPublished = Boolean(item?.isPublished);

      return isSameCreator && isDifferentCourse && isPublished;
    });
  }, [courseData, creator?._id, courseId]);
  const previewLectures = useMemo(
    () => lectures.filter((lecture) => Boolean(lecture?.isPreviewFree)),
    [lectures]
  );
  const selectedLecture = useMemo(
    () => lectures.find((lecture) => String(lecture?._id) === String(selectedLectureId)) || null,
    [lectures, selectedLectureId]
  );
  const selectedLectureVideoUrl = selectedLecture?.videoUrl
    ? getMediaUrl(selectedLecture.videoUrl, selectedLecture.updatedAt)
    : "";

  useEffect(() => {
    if (lectures.length === 0) {
      setSelectedLectureId(null);
      setHasStartedPreview(false);
      return;
    }

    const nextPreviewLecture = previewLectures[0] || null;

    setSelectedLectureId((currentId) => {
      const hasCurrentLecture = lectures.some(
        (lecture) => String(lecture?._id) === String(currentId)
      );

      if (hasCurrentLecture) {
        return currentId;
      }

      return nextPreviewLecture?._id || null;
    });
    setHasStartedPreview(false);
  }, [course, lectures, previewLectures]);

  const handleLectureSelect = (lecture) => {
    if (!lecture?.isPreviewFree) {
      return;
    }

    setSelectedLectureId(lecture._id);
    setHasStartedPreview(false);
    if (videoRef.current) {
      videoRef.current.pause();
    }
  };

  const handleStartPreview = () => {
    if (!selectedLectureVideoUrl) {
      return;
    }

    setHasStartedPreview(true);

    const player = videoRef.current;

    if (!player) {
      return;
    }

    player.load();
    player.play().catch(() => {
      setHasStartedPreview(false);
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#f6f6f6] px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl rounded-[2rem] bg-white px-6 py-16 text-center shadow-[0_12px_34px_rgba(15,23,42,0.08)]">
          <p className="text-lg font-semibold text-black">Loading course...</p>
        </div>
      </div>
    );
  }

  if (hasError || !course) {
    return (
      <div className="min-h-screen bg-[#f6f6f6] px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl rounded-[2rem] bg-white px-6 py-16 text-center shadow-[0_12px_34px_rgba(15,23,42,0.08)]">
          <p className="text-lg font-semibold text-black">Course not found.</p>
          <button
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
    <div className="min-h-screen bg-[#f6f6f6] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl rounded-[2rem] bg-white p-5 shadow-[0_14px_40px_rgba(15,23,42,0.08)] sm:p-8">
        <button
          onClick={() => navigate(-1)}
          className="mb-5 inline-flex items-center gap-2 text-base font-semibold text-black transition hover:text-black/70"
        >
          <FaArrowLeftLong />
        </button>

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:items-start">
          <div className="overflow-hidden rounded-[1.6rem] bg-[#111827]">
            {thumbnailUrl ? (
              <img
                src={thumbnailUrl}
                alt={course?.title || "Course thumbnail"}
                className="h-full min-h-[240px] w-full object-cover"
              />
            ) : (
              <div className="flex min-h-[240px] items-end bg-[linear-gradient(135deg,#111827_0%,#1d4ed8_55%,#f97316_100%)] p-6">
                <h1 className="max-w-[12ch] text-3xl font-black uppercase leading-tight text-white">
                  {course?.title || "Course"}
                </h1>
              </div>
            )}
          </div>

          <div className="pt-1">
            <h1 className="text-3xl font-bold text-black sm:text-4xl">
              {course?.title || "Untitled Course"}
            </h1>

            <p className="mt-3 text-lg text-black/60">{subTitle}</p>

            <div className="mt-4 flex items-center gap-2 text-lg font-semibold text-[#d4a200]">
              <FaStar />
              <span>5</span>
              <span className="text-base font-medium text-black/45">(1,200 Reviews)</span>
            </div>

            <div className="mt-4 flex items-end gap-3">
              <span className="text-3xl font-bold text-black">{currentPriceLabel}</span>
              {!isFree && (
                <span className="pb-1 text-lg font-semibold text-black/30 line-through">
                  {originalPriceLabel}
                </span>
              )}
            </div>

            <div className="mt-6 space-y-3 text-base text-black/65">
              <div className="flex items-center gap-3">
                <FaCheckSquare className="text-[#22c55e]" />
                <span>10+ hours of video content</span>
              </div>
              <div className="flex items-center gap-3">
                <FaCheckSquare className="text-[#22c55e]" />
                <span>Lifetime access to course materials</span>
              </div>
            </div>

 {isFree || isEnrolled ? (
  <button
    className="mt-3 rounded bg-green-100 px-4 py-2 text-green-500 transition hover:bg-green-200"
    onClick={() => navigate(`/viewlecture/${courseId}`)}
  >
    Watch Now
  </button>
) : (
  <button
    className="mt-7 rounded-xl bg-black px-8 py-3 text-base font-semibold text-white transition hover:bg-black/85"
    onClick={() => handleEnroll(courseId, userData._id)}
  >
    Enroll Now
  </button>
)}

          </div>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <div className="space-y-8">
            <section>
              <h2 className="text-2xl font-bold text-black">What You&apos;ll Learn</h2>
              <ul className="mt-4 list-disc space-y-2 pl-6 text-lg text-black/65">
                <li>{course?.description?.trim() || `Learn ${course?.category || "this course"} from beginning`}</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-black">Who This Course is For</h2>
              <p className="mt-4 text-lg text-black/65">
                Beginners, aspiring developers, and professionals looking to upgrade skills.
              </p>
            </section>

            <section className="rounded-[1.7rem] border border-black/10 bg-white p-6 shadow-[0_14px_34px_rgba(15,23,42,0.06)]">
              <h2 className="text-2xl font-bold text-black">Course Curriculum</h2>
              <p className="mt-2 text-lg font-medium text-black/45">
                {lectures.length} Lecture{lectures.length === 1 ? "" : "s"}
              </p>

              <div className="mt-6 space-y-3">
                {lectures.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-black/10 px-4 py-5 text-sm text-black/50">
                    No lectures added yet.
                  </div>
                ) : (
                  lectures.map((lecture) => {
                    const isLocked = !lecture?.isPreviewFree;
                    const isSelected =
                      String(lecture?._id) === String(selectedLectureId) && !isLocked;

                    return (
                      <button
                        key={lecture?._id}
                        type="button"
                        disabled={isLocked}
                        onClick={() => handleLectureSelect(lecture)}
                        className={`flex w-full items-center gap-3 rounded-2xl border px-4 py-4 text-left text-base font-semibold transition ${
                          isLocked
                            ? "cursor-not-allowed border-black/10 bg-black/[0.03] text-black/35"
                            : isSelected
                              ? "border-black/15 bg-[#f3f4f6] text-black shadow-[0_8px_22px_rgba(15,23,42,0.08)]"
                              : "border-black/10 bg-white text-black hover:bg-[#f8fafc]"
                        }`}
                      >
                        <span className={`${isLocked ? "text-black/35" : "text-black/70"}`}>
                          {isLocked ? <FaLock /> : <FaPlay />}
                        </span>
                        <span>{lecture?.lectureTitle || "Untitled Lecture"}</span>
                      </button>
                    );
                  })
                )}
              </div>
            </section>
          </div>

          <section className="rounded-[1.7rem] border border-black/10 bg-white p-6 shadow-[0_14px_34px_rgba(15,23,42,0.06)]">
            <div className="overflow-hidden rounded-[1.4rem] bg-black">
              {selectedLecture && selectedLectureVideoUrl ? (
                <div className="relative">
                  <video
                    key={selectedLecture?._id}
                    ref={videoRef}
                    src={selectedLectureVideoUrl}
                    controls
                    preload="metadata"
                    poster={!hasStartedPreview ? thumbnailUrl : undefined}
                    className="h-[240px] w-full bg-black sm:h-[320px] lg:h-[420px]"
                  />

                  {!hasStartedPreview && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-black/55 px-6 text-center">
                      <p className="text-xl font-semibold text-white">
                        {selectedLecture?.lectureTitle || "Selected Lecture"}
                      </p>
                      <button
                        type="button"
                        onClick={handleStartPreview}
                        className="inline-flex items-center gap-3 rounded-xl bg-white px-6 py-3 text-base font-semibold text-black transition hover:bg-white/90"
                      >
                        <FaPlay />
                        Start
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex h-[240px] items-center justify-center px-6 text-center text-base text-white/70 sm:h-[320px] lg:h-[420px]">
                  {selectedLecture && !selectedLectureVideoUrl
                    ? "This lecture does not have a video yet."
                    : "Select a free lecture to preview the video."}
                </div>
              )}
            </div>
          </section>
        </div>

        <section className="mt-10 rounded-[1.7rem] border border-black/10 bg-white p-6 shadow-[0_14px_34px_rgba(15,23,42,0.06)]">
          <h2 className="text-2xl font-bold text-black">Educator</h2>

          <div className="mt-5 flex items-center gap-4 rounded-[1.4rem] bg-[#f8fafc] p-4">
            {creatorImageUrl ? (
              <img
                src={creatorImageUrl}
                alt={creator?.name || "Educator"}
                className="h-20 w-20 rounded-full object-cover"
              />
            ) : (
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-black text-2xl font-bold text-white">
                {creatorInitial}
              </div>
            )}

            <div className="min-w-0">
              <p className="truncate text-2xl font-bold text-black">
                {creator?.name || "Educator"}
              </p>
              <p className="mt-1 text-base font-medium text-black/65">
                {creator?.description?.trim() || "Course educator"}
              </p>
              <p className="mt-1 break-all text-sm text-black/50">
                {creator?.email || "Email not available"}
              </p>
            </div>
          </div>
        </section>

        <section className="mt-8 rounded-[1.7rem] border border-black/10 bg-white p-6 shadow-[0_14px_34px_rgba(15,23,42,0.06)]">
          <h2 className="text-2xl font-bold text-black">
            Other Published Courses by the Educator
          </h2>

          {otherPublishedCourses.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed border-black/10 px-4 py-6 text-sm text-black/50">
              No other published courses from this educator yet.
            </div>
          ) : (
            <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {otherPublishedCourses.map((item) => {
                const otherThumbnailUrl = getMediaUrl(item?.thumbNail, item?.updatedAt);
                const otherPrice = Number(item?.price);
                const otherPriceLabel =
                  !Number.isFinite(otherPrice) || otherPrice <= 0
                    ? "Free"
                    : currencyFormatter.format(otherPrice);

                return (
                  <button
                    key={item?._id}
                    type="button"
                    onClick={() => navigate(`/viewcourse/${item?._id}`)}
                    className="overflow-hidden rounded-[1.5rem] border border-black/10 bg-white text-left shadow-[0_10px_25px_rgba(15,23,42,0.08)] transition hover:-translate-y-1 hover:shadow-[0_16px_30px_rgba(15,23,42,0.12)]"
                  >
                    {otherThumbnailUrl ? (
                      <img
                        src={otherThumbnailUrl}
                        alt={item?.title || "Course thumbnail"}
                        className="h-48 w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-48 items-end bg-[linear-gradient(135deg,#0f172a_0%,#2563eb_50%,#f97316_100%)] p-5">
                        <p className="max-w-[12ch] text-2xl font-black uppercase leading-tight text-white">
                          {item?.title || "Course"}
                        </p>
                      </div>
                    )}

                    <div className="space-y-3 p-5">
                      <h3 className="text-xl font-bold text-black">
                        {item?.title || "Untitled Course"}
                      </h3>
                      <p className="text-base text-black/55">
                        {item?.category || "Uncategorized"}
                      </p>

                      <div className="flex items-center justify-between pt-1 text-base font-semibold text-black">
                        <span>{otherPriceLabel}</span>
                        <span className="inline-flex items-center gap-1 text-[#d4a200]">
                          <FaStar />
                          5
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default ViewCourse;
