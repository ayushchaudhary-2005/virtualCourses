import axios from "axios";
import { serverURL } from "../App";
import { setCourseData } from "../redux/courseSlice";
import { useDispatch, useSelector } from "react-redux";
import { useEffect } from "react";

function usePublishedCourse() {
    const dispatch = useDispatch();
    const { refreshVersion } = useSelector((state) => state.course);
    useEffect(() => {
        const publishedCourses = async () => {
            try{
                let result = await axios.get(serverURL+"/api/course/getpublished",{withCredentials:true});
                console.log(result.data);
                dispatch(setCourseData(result.data));
            }
            catch(error){
                console.log(error);
            }
        }
        publishedCourses();
    },[dispatch, refreshVersion])
}

export default usePublishedCourse;
