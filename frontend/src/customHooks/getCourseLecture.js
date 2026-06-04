import axios from "axios";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { serverURL } from "../App";
import {
  clearLectureData,
  setLectureCourseData,
  setLectureData,
} from "../redux/lectureSlice";

function useCourseLecture(courseId) {
  const dispatch = useDispatch();
  const { userData } = useSelector((state) => state.user);
  const { refreshVersion } = useSelector((state) => state.lecture);

  useEffect(() => {
    const fetchCourseLectures = async () => {
      if (!courseId || userData?.role !== "educator") {
        dispatch(clearLectureData());
        return;
      }

      try {
        const result = await axios.get(
          `${serverURL}/api/course/courselecture/${courseId}`,
          { withCredentials: true }
        );

        dispatch(setLectureCourseData(result.data));
        dispatch(setLectureData(result.data?.lectures || []));
      } catch (error) {
        console.log(error);
        dispatch(clearLectureData());
      }
    };

    fetchCourseLectures();
  }, [courseId, dispatch, refreshVersion, userData]);
}

export default useCourseLecture;
