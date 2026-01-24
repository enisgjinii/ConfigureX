import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyBAczxGmgN4y8iXXnYwvOyfhdf2mvvzQUg",
  authDomain: "configurex-2faa2.firebaseapp.com",
  projectId: "configurex-2faa2",
  storageBucket: "configurex-2faa2.firebasestorage.app",
  messagingSenderId: "854900480392",
  appId: "1:854900480392:web:6f039cc7ac583a683bc23d",
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);
const googleProvider = new GoogleAuthProvider();

export { app, auth, db, storage, googleProvider };
