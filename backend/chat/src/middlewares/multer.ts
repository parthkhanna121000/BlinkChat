import multer from "multer";
import pkg from "multer-storage-cloudinary";
import cloudinary from "../config/cloudinary.js";

const CloudinaryStorage = (pkg as any).CloudinaryStorage || (pkg as any).default?.CloudinaryStorage || pkg;

const storage = new (CloudinaryStorage as any)({
  cloudinary: cloudinary,
  params: {
    folder: "chat-images",
    allowed_formats: ["jpg", "jpeg", "png", "gif", "webp"],
    transformation: [
      { width: 1200, height: 1200, crop: "limit" }, // Limit max dimensions
      { quality: "auto:good" }, // Auto quality optimization
      { fetch_format: "auto" }, // Auto format (WebP when supported)
    ],
  },
});

export const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB max
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only image files (JPG, PNG, GIF, WebP) are allowed") as any, false);
    }
  },
});