import axios from "axios";
import { serverURL } from "../App";
import { setCreatorCourseData } from "../redux/courseSlice";
import { useDispatch, useSelector } from "react-redux";
import { useEffect } from "react";

function useCreatorCourses() {
    const {userData} = useSelector(state => state.user);
    const { refreshVersion } = useSelector((state) => state.course);
    const dispatch = useDispatch();
    useEffect( () => {
        const creatorCourses = async () => {
            try{
                let result = await axios.get(serverURL+"/api/course/getcreator",{withCredentials:true});
                console.log(result.data);
                dispatch(setCreatorCourseData(result.data));

            }
            catch(error){
                console.log(error)
            }

        }
        creatorCourses();
    }
    ,[dispatch, refreshVersion, userData])

}

export default useCreatorCourses;
