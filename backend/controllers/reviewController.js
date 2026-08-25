import Course from "../models/course.js";
import Review from "../models/reviewModel.js";

export const createReview = async (req, res) => {
  try {
    const { rating, comment = "", courseId } = req.body;
    const userId = req.userId;
    const numericRating = Number(rating);

    if (!courseId) {
      return res.status(400).json({ message: "Course id is required" });
    }

    if (!Number.isFinite(numericRating) || numericRating < 1 || numericRating > 5) {
      return res.status(400).json({ message: "Rating must be between 1 and 5" });
    }

    const course = await Course.findById(courseId);

    if (!course) {
      return res.status(404).json({ message: "Course is not found" });
    }

    const isCreator = String(course.creator) === String(userId);
    const isEnrolled = Array.isArray(course.enrolledStudents)
      ? course.enrolledStudents.some((studentId) => String(studentId) === String(userId))
      : false;
    const isFreeCourse = Number(course.price) <= 0;

    if (isCreator) {
      return res.status(403).json({ message: "You cannot review your own course" });
    }

    if (!isEnrolled && !isFreeCourse) {
      return res.status(403).json({
        message: "Enroll in this course before adding a review",
      });
    }

    const alreadyReviewed = await Review.findOne({
      course: courseId,
      user: userId,
    });

    if (alreadyReviewed) {
      return res.status(400).json({
        message: "You have already reviewed this course",
      });
    }

    const review = new Review({
      course: courseId,
      user: userId,
      rating: numericRating,
      comment,
    });

    await review.save();

    course.reviews.push(review._id);
    await course.save();

    const populatedReview = await Review.findById(review._id).populate(
      "user",
      "name photoURL role"
    );

    return res.status(201).json(populatedReview);
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(400).json({
        message: "You have already reviewed this course",
      });
    }

    return res.status(500).json({
      message: `Failed to create review ${error}`,
    });
  }
};

export const getReviews = async (req, res) => {
  try {
    const { courseId } = req.query;
    const query = courseId ? { course: courseId } : {};

    const review = await Review.find(query)
      .populate("user", "name photoURL role")
      .sort({ reviewedAt: -1 });

    return res.status(200).json(review);
  } catch (error) {
    return res.status(500).json({
      message: `Failed to get review ${error}`,
    });
  }
};
