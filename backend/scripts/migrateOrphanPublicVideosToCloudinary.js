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
const uploadsDirectory = path.resolve(__dirname, "../uploads");
const manifestPath = path.resolve(uploadsDirectory, "orphan-video-manifest.json");
const videoExtensions = new Set([".mp4", ".mov", ".avi", ".mkv", ".webm", ".m4v"]);

const ensureDirectory = (directoryPath) => {
  if (!fs.existsSync(directoryPath)) {
    fs.mkdirSync(directoryPath, { recursive: true });
  }
};

const getFileNameFromVideoUrl = (videoUrl) => {
  if (!videoUrl) {
    return null;
  }

  const normalizedUrl = videoUrl.split("?")[0];
  const fileName = normalizedUrl.split("/").pop();
  return fileName ? path.basename(fileName) : null;
};

const migrateOrphanVideos = async () => {
  ensureDirectory(uploadsDirectory);
  await connectDb();

  const lectures = await Lecture.find({
    videoUrl: { $exists: true, $ne: null, $ne: "" },
  }).select("videoUrl");

  const referencedFiles = new Set(
    lectures.map((lecture) => getFileNameFromVideoUrl(lecture.videoUrl)).filter(Boolean)
  );

  const orphanVideoFiles = fs
    .readdirSync(publicDirectory, { withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => entry.name)
    .filter((fileName) => videoExtensions.has(path.extname(fileName).toLowerCase()))
    .filter((fileName) => !referencedFiles.has(fileName));

  if (!orphanVideoFiles.length) {
    console.log("No orphan videos found in public storage.");
    return;
  }

  const manifest = [];

  for (const fileName of orphanVideoFiles) {
    const localFilePath = path.resolve(publicDirectory, fileName);

    const uploadedVideoUrl = await uploadOnCloudinary(
      {
        path: localFilePath,
        originalname: fileName,
        mimetype: "video/*",
      },
      {
        resourceType: "video",
        folder: "virtual-courses/orphan-videos",
      }
    );

    if (!uploadedVideoUrl) {
      manifest.push({
        fileName,
        status: "failed",
      });
      console.warn(`Failed to migrate orphan video: ${fileName}`);
      continue;
    }

    manifest.push({
      fileName,
      status: "uploaded",
      cloudinaryUrl: uploadedVideoUrl,
    });
    console.log(`Migrated orphan video: ${fileName}`);
  }

  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));

  const uploadedCount = manifest.filter((item) => item.status === "uploaded").length;
  const failedCount = manifest.filter((item) => item.status === "failed").length;
  console.log(
    `Orphan video migration complete. Uploaded: ${uploadedCount}, Failed: ${failedCount}`
  );
  console.log(`Manifest saved to ${manifestPath}`);
};

try {
  await migrateOrphanVideos();
} catch (error) {
  console.error("Orphan video migration failed:", error);
  process.exitCode = 1;
} finally {
  await mongoose.connection.close();
}
