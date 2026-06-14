const {
  S3Client,
  GetObjectCommand,
  PutObjectCommand,
  DeleteObjectCommand,
} = require("@aws-sdk/client-s3");
const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");
const { handlers } = require("../utils/handlers");

// Initialize S3 client
const s3Client = new S3Client({
  region: process.env.AWS_REGION || "us-east-1",
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

const bucketName = process.env.AWS_S3_BUCKET_NAME;

// Utility functions for S3 operations
const s3Utils = {
  // Generate presigned URL for file access
  generatePresignedUrl: async (key, expiresIn = 3600) => {
    try {
      const command = new GetObjectCommand({
        Bucket: bucketName,
        Key: key,
      });

      const presignedUrl = await getSignedUrl(s3Client, command, { expiresIn });
      return presignedUrl;
    } catch (error) {
      handlers.logger.error({
        message: `Error generating presigned URL: ${error.message}`,
      });
      throw error;
    }
  },

  // Upload file to S3
  uploadFile: async (key, body, contentType) => {
    try {
      const command = new PutObjectCommand({
        Bucket: bucketName,
        Key: key,
        Body: body,
        ContentType: contentType,
      });

      const result = await s3Client.send(command);
      return result;
    } catch (error) {
      handlers.logger.error({
        message: `Error uploading file to S3: ${error.message}`,
      });
      throw error;
    }
  },

  // Delete file from S3
  deleteFile: async (key) => {
    try {
      const command = new DeleteObjectCommand({
        Bucket: bucketName,
        Key: key,
      });

      const result = await s3Client.send(command);
      return result;
    } catch (error) {
      handlers.logger.error({
        message: `Error deleting file from S3: ${error.message}`,
      });
      throw error;
    }
  },

  // Get S3 file URL
  getFileUrl: (key) => {
    return `https://${bucketName}.s3.${
      process.env.AWS_REGION || "us-east-1"
    }.amazonaws.com/${key}`;
  },

  // Check if S3 is properly configured
  isConfigured: () => {
    return !!(
      process.env.AWS_ACCESS_KEY_ID &&
      process.env.AWS_SECRET_ACCESS_KEY &&
      process.env.AWS_S3_BUCKET_NAME
    );
  },
};

module.exports = {
  s3Client,
  bucketName,
  s3Utils,
};