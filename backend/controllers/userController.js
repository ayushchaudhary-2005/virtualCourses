import User from "../models/users.js"
import uploadOnCloudinary from "../config/cloudinary.js";

export const getCurrentUser = async (req,res) => {
    try{
        let user = await User.findById(req.userId).select("-password").populate("enorlledCourses");
        if(!user){
            return res.status(404).json({message:"User not found"});
        }

        const userData = user.toObject();
        userData.enrolledCourses = Array.isArray(userData.enorlledCourses)
          ? userData.enorlledCourses
          : [];

        return res.status(200).json(userData);
    }
    catch(error){
        return res.status(401).json({message:`GetCurrent user error:${error}`})

    }

}



export const updateProfile = async (req, res) => {
  try {
    const userId = req.userId;
    const { description, name } = req.body;
    const updates = {};

    if (typeof name === "string") {
      updates.name = name.trim();
    }

    if (typeof description === "string") {
      updates.description = description.trim();
    }

    if (req.file) {
      updates.photoURL = await uploadOnCloudinary(req.file.path);
    }

    const user = await User.findByIdAndUpdate(
      userId,
      updates,
      { returnDocument: "after" }
    ).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not Found",
      });
    }

    return res.status(200).json(user);

  } catch (error) {
    return res.status(500).json({
      message: `updateProfile error ${error}`,
    });
  }
};
