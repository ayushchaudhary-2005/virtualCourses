import axios from "axios";
import { useEffect } from "react";
import { serverURL } from "../App";
import { useDispatch } from "react-redux";
import { setUserData } from "../redux/userSlice";

const useCurrentUser = () => {
    const dispatch = useDispatch();
    useEffect(() => {
        const fetchUser = async () => {
            try{
                let result = await axios.get(serverURL+"/api/user/getCurrentUser",{withCredentials:true});
                dispatch(setUserData(result.data));
            }
            catch(error){
                console.log(error);
                dispatch(setUserData(null));

            }

        }
        fetchUser();


        },[]);
} 
export default useCurrentUser;
