import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  "projectId": "studio-5598467672-ab017",
  "appId": "1:91838162703:web:f90cf81c0131b0277f407a",
  "storageBucket": "studio-5598467672-ab017.appspot.com",
  "apiKey": "AIzaSyBBQpvWKKVNBelI1a39oFGuUmax6An91r0",
  "authDomain": "studio-5598467672-ab017.firebaseapp.com",
  "measurementId": "",
  "messagingSenderId": "91838162703"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

export { app, auth, db, storage };
