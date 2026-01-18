import { db } from "./firebase";
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  where,
  serverTimestamp,
} from "firebase/firestore";

/**
 * Get Firebase Admin Firestore instance (server-side only)
 * Initializes Firebase Admin SDK if not already initialized
 */
export async function getFirestoreAdmin() {
  const admin = await import('firebase-admin');
  
  if (!admin.apps.length) {
    const clientEmail = process.env.FIREBASE_ADMIN_EMAIL || '';
    const projectId = clientEmail.split('@')[1]?.split('.')[0] || '';
    
    admin.initializeApp({
      credential: admin.credential.cert({
        project_id: projectId,
        client_email: clientEmail,
        private_key: process.env.FIREBASE_ADMIN_KEY?.replace(/\\n/g, '\n'),
      }),
    });
  }
  
  return admin.firestore();
}
