import Razorpay from "razorpay";
import dotenv from "dotenv";
import User from "../models/users.js";
import Course from "../models/course.js";

dotenv.config();

// Razorpay Instance
const RazorPayInstance = new Razorpay({
  key_id: process.env.RAZORPAY_API_KEY,
  key_secret: process.env.RAZORPAY_SECRET_KEY,
});

// ================= CREATE ORDER =================
export const RazorpayOrder = async (req, res) => {
  try {
    const { courseId } = req.body;

    const course = await Course.findById(courseId);
    if (!course) {
      return res
        .status(404)
        .json({ message: "Course is not found" });
    }

    const options = {
      amount: course.price * 100, // paise
      currency: "INR",
      receipt: `${courseId}`,
    };

    const order = await RazorPayInstance.orders.create(options);

    return res.status(200).json(order);
  } catch (error) {
    return res.status(500).json({
      message: `Failed to create Razorpay Order ${error}`,
    });
  }
};

// ================= VERIFY PAYMENT =================
export const verifyPayment = async (req, res) => {
  try {
    const { courseId, userId, razorpay_order_id } = req.body;

    const orderInfo = await RazorPayInstance.orders.fetch(
      razorpay_order_id
    );

    if (orderInfo.status === "paid") {
      const user = await User.findById(userId);
      if (!user) {
        return res.status(404).json({
          message: "User not found",
        });
      }

      const enrolledCourses = Array.isArray(user.enorlledCourses)
        ? user.enorlledCourses
        : [];

      const isAlreadyEnrolled = enrolledCourses.some(
        (id) => String(id) === String(courseId)
      );

      if (!isAlreadyEnrolled) {
        user.enorlledCourses = [...enrolledCourses, courseId];
        await user.save();
      }

      const course = await Course.findById(courseId).populate(
        "lectures"
      );
      if (!course) {
        return res.status(404).json({
          message: "Course is not found",
        });
      }

      const isStudentAdded = course.enrolledStudents.some(
        (id) => String(id) === String(userId)
      );

      if (!isStudentAdded) {
        course.enrolledStudents.push(userId);
        await course.save();
      }

      return res.status(200).json({
        message: "Payment verified and enrollment successful",
      });
    } else {
      return res.status(400).json({
        message: "Payment failed",
      });
    }
  } catch (error) {
    return res.status(500).json({
      message: `Internal server error during payment verification ${error}`,
    });
  }
};
