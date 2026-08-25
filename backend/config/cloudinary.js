import { v2 as cloudinary } from "cloudinary";
import fs from "fs";
import path from "path";

const videoExtensions = new Set([
  ".mp4",
  ".mov",
  ".avi",
  ".mkv",
  ".webm",
  ".m4v",
]);

const removeLocalFile = (filePath) => {
  if (filePath && fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
};

const hasCloudinaryConfig = () =>
  Boolean(
    process.env.CLOUDINARY_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );

const isVideoFile = (file) => {
  if (!file) {
    return false;
  }

  if (file.mimetype?.startsWith("video/")) {
    return true;
  }

  const extension = path.extname(file.originalname || file.path || "").toLowerCase();
  return videoExtensions.has(extension);
};

const uploadLargeVideo = (filePath, uploadOptions) =>
  new Promise((resolve, reject) => {
    cloudinary.uploader.upload_large(
      filePath,
      {
        ...uploadOptions,
        chunk_size: 6000000,
      },
      (error, result) => {
        if (error) {
          reject(error);
          return;
        }

        resolve(result);
      },
    );
  });

const uploadOnCloudinary = async (file, options = {}) => {
  const filePath = typeof file === "string" ? file : file?.path;
  const isVideo = options.resourceType === "video" || isVideoFile(file);

  try {
    if (!filePath) {
      return null;
    }

    if (!hasCloudinaryConfig()) {
      return null;
    }

    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    });

    const uploadOptions = {
      resource_type: isVideo ? "video" : "image",
      folder: options.folder || "virtual-courses",
      timeout: isVideo ? 600000 : 120000,
    };

    const uploadResult = isVideo
      ? await uploadLargeVideo(filePath, uploadOptions)
      : await cloudinary.uploader.upload(filePath, uploadOptions);

    removeLocalFile(filePath);
    return uploadResult.secure_url;
  } catch (error) {
    removeLocalFile(filePath);
    console.warn(
      `Cloudinary upload failed: ${error?.error?.message || error?.message || "Unknown error"}`
    );
    return null;
  }
};

export default uploadOnCloudinary;
