import admin from 'firebase-admin';

let firebaseApp;

const initializeFirebase = () => {
  try {
    if (!firebaseApp) {
      firebaseApp = admin.initializeApp({
        credential: admin.credential.cert({
          projectId: process.env.FIREBASE_PROJECT_ID,
          clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
          privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
        }),
        storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
      });
      console.log('Firebase Admin initialized successfully');
    }
    return firebaseApp;
  } catch (error) {
    console.error('Firebase initialization error:', error.message);
    throw error;
  }
};

// Get Firebase Storage bucket
const getStorageBucket = () => {
  try {
    return admin.storage().bucket();
  } catch (error) {
    console.error('Failed to get storage bucket:', error.message);
    throw error;
  }
};

export { initializeFirebase, admin, getStorageBucket };
