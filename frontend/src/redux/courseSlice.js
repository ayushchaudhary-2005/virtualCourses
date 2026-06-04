import { createSlice } from "@reduxjs/toolkit";

const courseSlice = createSlice({
  name: "course", 
  initialState: {
    creatorCourseData: null,
    courseData: null,
    refreshVersion: 0,
  },
  reducers: {
    setCreatorCourseData: (state, action) => {
      state.creatorCourseData = action.payload;
    },
    setCourseData: (state, action) => {
      state.courseData = action.payload;
    },
    bumpCourseRefresh: (state) => {
      state.refreshVersion += 1;
    },
  }
});

export const { setCreatorCourseData } = courseSlice.actions;
export const { setCourseData, bumpCourseRefresh } = courseSlice.actions;
export default courseSlice.reducer;
