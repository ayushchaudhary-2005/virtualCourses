import Course from "../models/course.js";
import uploadOnCloudinary from "../config/cloudinary.js";
import Lecture from "../models/lecture.js";
import User from "../models/users.js";
import fs from "fs";

export const createCourse = async (req, res) => {
  try {
    const {
      title,
      category,
      subTitle = "",
      description = "",
      level,
      price = 0,
      isPublished = false,
    } = req.body;

    if (!title || !category) {
      return res.status(400).json({ message: "title or category is missing" });
    }

    const course = await Course.create({
      title,
      category,
      subTitle,
      description,
      level,
      price,
      isPublished,
      creator: req.userId,
    });

    return res.status(201).json(course);
  } catch (error) {
    return res
      .status(500)
      .json({ message: `${error} occured while creating the course` });
  }
};

export const getPublishedCourses = async (req, res) => {
  try {
    const publishedCourses = await Course.find({ isPublished: true })
      .populate("creator", "name photoURL email description role")
      .populate("lectures")
      .populate({
        path: "reviews",
        options: { sort: { createdAt: -1 } },
        populate: {
          path: "user",
          select: "name photoURL role",
        },
      });

    return res.status(200).json(publishedCourses);
  } catch (error) {
    return res
      .status(500)
      .json({ message: `${error} occured fetching the publishedCoureses` });
  }
};

export const getPublishedCourseById = async (req, res) => {
  try {
    const { courseId } = req.params;

    const course = await Course.findOne({ _id: courseId, isPublished: true })
      .populate("creator", "name photoURL email description role")
      .populate("lectures")
      .populate({
        path: "reviews",
        options: { sort: { createdAt: -1 } },
        populate: {
          path: "user",
          select: "name photoURL role",
        },
      });

    if (!course) {
      return res.status(404).json({ message: "Published course not found" });
    }

    return res.status(200).json(course);
  } catch (error) {
    return res
      .status(500)
      .json({ message: `${error} occured fetching the published course` });
  }
};

export const getCreatorCourses = async (req, res) => {
  try {
    const courses = await Course.find({ creator: req.userId }).sort({
      createdAt: -1,
    });

    return res.status(200).json(courses);
  } catch (error) {
    return res
      .status(500)
      .json({ message: `${error} occured fetching the creator courses` });
  }
};

export const editCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    const {
      title,
      subTitle,
      description,
      category,
      level,
      isPublished,
      price,
    } = req.body;

    const course = await Course.findById(courseId);

    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    if (String(course.creator) !== String(req.userId)) {
      return res.status(403).json({ message: "Not allowed to edit this course" });
    }

    const updateData = {};

    if (title !== undefined) updateData.title = title;
    if (subTitle !== undefined) updateData.subTitle = subTitle;
    if (description !== undefined) updateData.description = description;
    if (category !== undefined) updateData.category = category;
    if (level !== undefined) updateData.level = level;
    if (isPublished !== undefined) updateData.isPublished = isPublished;
    if (price !== undefined) updateData.price = price;

    if (req.file) {
      const uploadedThumbnailUrl = await uploadOnCloudinary(req.file);
      updateData.thumbNail =
        uploadedThumbnailUrl ||
        `${req.protocol}://${req.get("host")}/public/${req.file.filename}`;
    }

    const updatedCourse = await Course.findByIdAndUpdate(courseId, updateData, {
      returnDocument: "after",
      runValidators: true,
    });

    return res.status(200).json(updatedCourse);
  } catch (error) {
    return res
      .status(500)
      .json({ message: `${error} occured while updating the course` });
  }
};

export const getCourseById = async (req, res) => {
  try {
    const { courseId } = req.params;
    const course = await Course.findById(courseId);

    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    return res.status(200).json(course);
  } catch (error) {
    return res
      .status(500)
      .json({ message: `${error} occured while getting the course` });
  }
};

export const removeCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    const course = await Course.findById(courseId);

    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    if (String(course.creator) !== String(req.userId)) {
      return res.status(403).json({ message: "Not allowed to delete this course" });
    }

    await Course.findByIdAndDelete(courseId);

    return res.status(200).json({ message: "deleted course successfully" });
  } catch (error) {
    return res
      .status(500)
      .json({ message: `${error} occured while deleting the course` });
  }
};


//for lecture 

export const createLecture = async (req, res) => {
  try {
    const { lectureTitle } = req.body;
    const { courseId } = req.params;

    if (!lectureTitle || !courseId) {
      return res.status(400).json({
        message: "lectureTitle is required",
      });
    }

    const lecture = await Lecture.create({ lectureTitle });
    const course = await Course.findById(courseId);

    if (course) {
      course.lectures.push(lecture._id);
    }

    await course.populate("lectures");
    await course.save();

    return res.status(201).json({ lecture, course });

  } catch (error) {
    return res.status(500).json({
      message: `failed to create Lecture ${error}`,
    });
  }
};


export const getCourseLecture = async (req, res) => {
  try {
    const { courseId } = req.params;

    const course = await Course.findById(courseId);

    if (!course) {
      return res.status(404).json({
        message: "Course is not found",
      });
    }

    await course.populate("lectures");
    await course.save();

    return res.status(200).json(course);

  } catch (error) {
    return res.status(500).json({
      message: `Error fetching course lectures: ${error}`,
    });
  }
};


export const editLecture = async (req, res) => {
  try {
    const { lectureId } = req.params;
    const { isPreviewFree, lectureTitle } = req.body;

    const lecture = await Lecture.findById(lectureId);

    if (!lecture) {
      return res.status(404).json({
        message: "Lecture is not found",
      });
    }

    if (req.file) {
      const maxVideoSize = 100 * 1024 * 1024;

      if (req.file.size > maxVideoSize) {
        fs.unlink(req.file.path, () => {});
        return res.status(413).json({
          message: "Video must be 100 MB or smaller. Please compress the video and try again.",
        });
      }

      const uploadedVideoUrl = await uploadOnCloudinary(req.file, {
        resourceType: "video",
        folder: "virtual-courses/lectures",
      });

      if (!uploadedVideoUrl) {
        return res.status(500).json({
          message: "Video upload failed. Please check cloud storage configuration and try again.",
        });
      }

      lecture.videoUrl = uploadedVideoUrl;
    }

    if (lectureTitle) {
      lecture.lectureTitle = lectureTitle;
    }

    if (isPreviewFree !== undefined) {
      lecture.isPreviewFree = isPreviewFree === "true" || isPreviewFree === true;
    }

    await lecture.save();

    return res.status(200).json(lecture);

  } catch (error) {
    return res.status(500).json({
      message: `failed to edit lecture ${error}`,
    });
  }
};



export const removeLecture = async (req, res) => {
  try {
    const { lectureId } = req.params;

    const lecture = await Lecture.findByIdAndDelete(lectureId);

    if (!lecture) {
      return res.status(404).json({
        message: "Lecture is not found",
      });
    }

    await Course.updateOne(
      { lectures: lectureId },
      { $pull: { lectures: lectureId } }
    );

    return res.status(200).json({
      message: "Lecture Removed",
    });

  } catch (error) {
    return res.status(500).json({
      message: `failed to remove lecture ${error}`,
    });
  }
};




export const getCreatorById = async (req, res) => {
  try {
    const { userId } = req.body;

    const user = await User.findById(userId).select("-password");

    if (!user) {
      return res.status(404).json({ message: "User is not Found" });
    }

    return res.status(200).json(user);
  } catch (error) {
    return res
      .status(500)
      .json({ message: `Failed to get Creator ${error}` });
  }
};
