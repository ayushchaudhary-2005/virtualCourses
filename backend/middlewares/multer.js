import fs from "fs";
import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const publicDirectory = path.resolve(__dirname, "../public");
const tempUploadDirectory = path.resolve(__dirname, "../uploads/tmp");

const ensureDirectory = (directoryPath) => {
  if (!fs.existsSync(directoryPath)) {
    fs.mkdirSync(directoryPath, { recursive: true });
  }
};

ensureDirectory(publicDirectory);
ensureDirectory(tempUploadDirectory);

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const destination = file.mimetype?.startsWith("video/")
      ? tempUploadDirectory
      : publicDirectory;

    cb(null, destination);
  },
  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname);
    const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${extension}`;
    cb(null, uniqueName);
  },
});

const upload = multer({ storage });

export { publicDirectory };
export default upload;
