const multer = require("multer");
const multerS3 = require("multer-s3");
const path = require("path");
const fs = require("fs");
const useLocal = process.env.LOCAL_UPLOADS === "true" || true; // Force local storage for debugging

console.log('🔧 Multer Configuration:');
console.log('📁 LOCAL_UPLOADS:', process.env.LOCAL_UPLOADS);
console.log('💾 Using local storage:', useLocal);

// Add middleware to log file uploads
const fileUploadLogger = (req, res, next) => {
  console.log('📤 File upload middleware triggered');
  console.log('📋 req.file:', req.file);
  console.log('📋 req.files:', req.files);
  console.log('📋 req.body:', req.body);
  next();
};

let s3Client, bucketName, s3Utils, s3Storage;
if (!useLocal) {

 const awsConfig = require("../config/aws-s3");
 s3Client = awsConfig.s3Client;
 bucketName = awsConfig.bucketName;
 s3Utils = awsConfig.s3Utils;

 if (!s3Utils.isConfigured()) {
 console.warn(
 "AWS S3 configuration is incomplete. Please check your environment variables:"
 );
 console.warn("- AWS_ACCESS_KEY_ID");
 console.warn("- AWS_SECRET_ACCESS_KEY");
 console.warn("- AWS_S3_BUCKET_NAME");
 console.warn("- AWS_REGION (optional, defaults to us-east-1)");
 }

 s3Storage = multerS3({
 s3: s3Client,
 bucket: bucketName,
 metadata: (req, file, cb) => {
 cb(null, { fieldName: file.fieldname });
 },
 key: (req, file, cb) => {
 let folder = "docs";
 if (file.mimetype.startsWith("image")) {
 folder = "images";
 } else if (file.mimetype.startsWith("video")) {
 folder = "videos";
 } else if (file.mimetype.startsWith("audio")) {
 folder = "audios";
 }

 const timestamp = Date.now();
 const extension = path.extname(file.originalname);
 const filename = `Stikit-Connection-Uploads/${folder}/${timestamp}-${Math.random()
 .toString(36)
 .substring(2)}${extension}`;
 cb(null, filename);
 },
 contentType: (req, file, cb) => {
 cb(null, file.mimetype);
 },
 });
}

const localStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const fs = require('fs');
    const path = require('path');
    let uploadPath;

    // Use different directories based on field name
    if (file.fieldname === 'profilePicture') {
      uploadPath = path.join(__dirname, '../../uploads/profile');
    } else {
      uploadPath = path.join(__dirname, '../../uploads/images');
    }

    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + Math.random().toString(36).substring(2) + path.extname(file.originalname));
  }
});

const storage = useLocal ? localStorage : s3Storage;

const upload = multer({
 storage,
 limits: {
 fileSize: 50 * 1024 * 1024,
 },
 fileFilter: (req, file, cb) => {
 const allowedMimeTypes = [
 "image/jpeg",
 "image/jpg",
 "image/png",
 "image/gif",
 "image/webp",
 "video/mp4",
 "video/avi",
 "video/mov",
 "video/wmv",
 "video/flv",
 "video/webm",
 "audio/mp3",
 "audio/wav",
 "audio/ogg",
 "audio/m4a",
 "application/pdf",
 "application/msword",
 "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
 "application/vnd.ms-excel",
 "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
 ];

 if (allowedMimeTypes.includes(file.mimetype)) cb(null, true);
 else cb(new Error("Invalid file type. Only images, videos, audio, and documents are allowed."), false);
 },
});

module.exports = upload;