import dotenv from "dotenv";
import fs from "fs";
import mongoose from "mongoose";
import path from "path";
import { fileURLToPath } from "url";
import connectDb from "../config/db.js";
import uploadOnCloudinary from "../config/cloudinary.js";
import Course from "../models/course.js";
import User from "../models/users.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const publicDirectory = path.resolve(__dirname, "../public");
const uploadsDirectory = path.resolve(__dirname, "../uploads");
const manifestPath = path.resolve(uploadsDirectory, "orphan-image-manifest.json");
const imageExtensions = new Set([".png", ".jpg", ".jpeg", ".webp", ".gif", ".avif"]);

const ensureDirectory = (directoryPath) => {
  if (!fs.existsSync(directoryPath)) {
    fs.mkdirSync(directoryPath, { recursive: true });
  }
};

const getFileNameFromUrl = (value) => {
  if (!value) {
    return null;
  }

  const normalizedValue = value.split("?")[0];
  const fileName = normalizedValue.split("/").pop();
  return fileName ? path.basename(fileName) : null;
};

const migrateOrphanImages = async () => {
  ensureDirectory(uploadsDirectory);
  await connectDb();

  const [courses, users] = await Promise.all([
    Course.find({ thumbNail: { $exists: true, $ne: null, $ne: "" } }).select("thumbNail"),
    User.find({ photoURL: { $exists: true, $ne: null, $ne: "" } }).select("photoURL"),
  ]);

  const referencedFiles = new Set([
    ...courses.map((course) => getFileNameFromUrl(course.thumbNail)),
    ...users.map((user) => getFileNameFromUrl(user.photoURL)),
  ].filter(Boolean));

  const orphanImageFiles = fs
    .readdirSync(publicDirectory, { withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => entry.name)
    .filter((fileName) => imageExtensions.has(path.extname(fileName).toLowerCase()))
    .filter((fileName) => !referencedFiles.has(fileName));

  if (!orphanImageFiles.length) {
    console.log("No orphan images found in public storage.");
    return;
  }

  const manifest = [];

  for (const fileName of orphanImageFiles) {
    const localFilePath = path.resolve(publicDirectory, fileName);

    const uploadedImageUrl = await uploadOnCloudinary(
      {
        path: localFilePath,
        originalname: fileName,
        mimetype: "image/*",
      },
      {
        folder: "virtual-courses/orphan-images",
      }
    );

    if (!uploadedImageUrl) {
      manifest.push({
        fileName,
        status: "failed",
      });
      console.warn(`Failed to migrate orphan image: ${fileName}`);
      continue;
    }

    manifest.push({
      fileName,
      status: "uploaded",
      cloudinaryUrl: uploadedImageUrl,
    });
    console.log(`Migrated orphan image: ${fileName}`);
  }

  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));

  const uploadedCount = manifest.filter((item) => item.status === "uploaded").length;
  const failedCount = manifest.filter((item) => item.status === "failed").length;
  console.log(
    `Orphan image migration complete. Uploaded: ${uploadedCount}, Failed: ${failedCount}`
  );
  console.log(`Manifest saved to ${manifestPath}`);
};

try {
  await migrateOrphanImages();
} catch (error) {
  console.error("Orphan image migration failed:", error);
  process.exitCode = 1;
} finally {
  await mongoose.connection.close();
}
