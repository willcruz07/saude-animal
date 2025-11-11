import admin from 'firebase-admin';

let firebaseAdminInstance: admin.app.App | null = null;

export function getFirebaseAdmin(): admin.app.App | null {
  if (firebaseAdminInstance) {
    return firebaseAdminInstance;
  }

  const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY;
  const projectId = process.env.FIREBASE_ADMIN_PROJECT_ID;

  if (!clientEmail || !privateKey || !projectId) {
    console.warn('Firebase Admin: Environment variables not found');
    return null;
  }

  try {
    if (admin.apps.length > 0) {
      firebaseAdminInstance = admin.apps[0] as admin.app.App;
      return firebaseAdminInstance;
    }

    firebaseAdminInstance = admin.initializeApp({
      credential: admin.credential.cert({
        clientEmail,
        privateKey: privateKey.replace(/\\n/g, '\n'),
        projectId,
      }),
    });

    return firebaseAdminInstance;
  } catch (error) {
    console.error('Firebase Admin initialization error:', error);
    return null;
  }
}

const firebaseAdmin = {
  auth: () => {
    const app = getFirebaseAdmin();
    return app ? app.auth() : null;
  },
  firestore: () => {
    const app = getFirebaseAdmin();
    return app ? app.firestore() : null;
  },
};

export default firebaseAdmin;
