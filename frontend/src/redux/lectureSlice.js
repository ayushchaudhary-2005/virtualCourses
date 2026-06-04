import { createSlice } from "@reduxjs/toolkit";

const lectureSlice = createSlice({
  name: "lecture",
  initialState: {
    lectureData: [],
    lectureCourseData: null,
    refreshVersion: 0,
  },
  reducers: {
    setLectureData: (state, action) => {
      state.lectureData = action.payload;
    },
    setLectureCourseData: (state, action) => {
      state.lectureCourseData = action.payload;
    },
    bumpLectureRefresh: (state) => {
      state.refreshVersion += 1;
    },
    clearLectureData: (state) => {
      state.lectureData = [];
      state.lectureCourseData = null;
    },
  },
});

export const {
  setLectureData,
  setLectureCourseData,
  bumpLectureRefresh,
  clearLectureData,
} = lectureSlice.actions;

export default lectureSlice.reducer;
