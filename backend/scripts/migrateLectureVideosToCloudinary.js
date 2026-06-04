import dotenv from "dotenv";
import fs from "fs";
import mongoose from "mongoose";
import path from "path";
import { fileURLToPath } from "url";
import connectDb from "../config/db.js";
import uploadOnCloudinary from "../config/cloudinary.js";
import Lecture from "../models/lecture.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const publicDirectory = path.resolve(__dirname, "../public");
const localVideoPattern = /\/public\/([^/?]+)$/i;

const getLocalVideoPath = (videoUrl) => {
  if (!videoUrl) {
    return null;
  }

  const normalizedUrl = videoUrl.split("?")[0];
  const match = normalizedUrl.match(localVideoPattern);

  if (!match?.[1]) {
    return null;
  }

  return path.resolve(publicDirectory, path.basename(match[1]));
};

const migrateLectureVideos = async () => {
  await connectDb();

  const lectures = await Lecture.find({
    videoUrl: { $regex: "/public/", $options: "i" },
  });

  if (!lectures.length) {
    console.log("No lecture videos found in local public storage.");
    return;
  }

  let migratedCount = 0;
  let skippedCount = 0;

  for (const lecture of lectures) {
    const localFilePath = getLocalVideoPath(lecture.videoUrl);

    if (!localFilePath || !fs.existsSync(localFilePath)) {
      skippedCount += 1;
      console.warn(`Skipped lecture ${lecture._id}: local file not found.`);
      continue;
    }

    const uploadedVideoUrl = await uploadOnCloudinary(
      {
        path: localFilePath,
        originalname: path.basename(localFilePath),
        mimetype: "video/*",
      },
      {
        resourceType: "video",
        folder: "virtual-courses/lectures",
      }
    );

    if (!uploadedVideoUrl) {
      skippedCount += 1;
      console.warn(`Skipped lecture ${lecture._id}: cloud upload failed.`);
      continue;
    }

    lecture.videoUrl = uploadedVideoUrl;
    await lecture.save();
    migratedCount += 1;
    console.log(`Migrated lecture ${lecture._id}`);
  }

  console.log(`Lecture migration complete. Migrated: ${migratedCount}, Skipped: ${skippedCount}`);
};

try {
  await migrateLectureVideos();
} catch (error) {
  console.error("Lecture video migration failed:", error);
  process.exitCode = 1;
} finally {
  await mongoose.connection.close();
}
