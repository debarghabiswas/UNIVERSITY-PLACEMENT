import { getStorageBucket } from '../config/firebase.js';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

/**
 * Upload file to Firebase Storage
 * @param {Object} file - Multer file object
 * @param {string} folder - Storage folder (e.g., 'resumes', 'job-descriptions')
 * @returns {Object} Upload result with URL and path
 */
export const uploadToFirebase = async (file, folder = 'uploads') => {
  try {
    const bucket = getStorageBucket();
    
    // Generate unique filename
    const fileExtension = path.extname(file.originalname);
    const uniqueFilename = `${folder}/${uuidv4()}${fileExtension}`;
    
    // Create file reference
    const fileRef = bucket.file(uniqueFilename);
    
    // Upload file
    await fileRef.save(file.buffer, {
      metadata: {
        contentType: file.mimetype,
        metadata: {
          originalName: file.originalname,
          uploadedAt: new Date().toISOString(),
        },
      },
    });
    
    // Make file publicly accessible
    await fileRef.makePublic();
    
    // Get public URL
    const publicUrl = `https://storage.googleapis.com/${bucket.name}/${uniqueFilename}`;
    
    return {
      success: true,
      url: publicUrl,
      path: uniqueFilename,
      filename: file.originalname,
    };
  } catch (error) {
    console.error('Firebase upload error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Delete file from Firebase Storage
 * @param {string} filePath - File path in storage
 * @returns {boolean} Success status
 */
export const deleteFromFirebase = async (filePath) => {
  try {
    const bucket = getStorageBucket();
    await bucket.file(filePath).delete();
    return true;
  } catch (error) {
    console.error('Firebase delete error:', error);
    return false;
  }
};

/**
 * Get signed URL for private file access
 * @param {string} filePath - File path in storage
 * @param {number} expiresIn - Expiration time in milliseconds
 * @returns {string} Signed URL
 */
export const getSignedUrl = async (filePath, expiresIn = 3600000) => {
  try {
    const bucket = getStorageBucket();
    const [url] = await bucket.file(filePath).getSignedUrl({
      action: 'read',
      expires: Date.now() + expiresIn,
    });
    return url;
  } catch (error) {
    console.error('Error getting signed URL:', error);
    throw error;
  }
};
