// src/firebase.js
import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import {
  getAuth,
  setPersistence,
  browserLocalPersistence,
  browserSessionPersistence,
} from 'firebase/auth';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyD3WGaaT03dyoNLSdEd67ShZ7G94ag0yWU",
  authDomain: "unieatsapp-c6a4f.firebaseapp.com",
  projectId: "unieatsapp-c6a4f",
  storageBucket: "unieatsapp-c6a4f.firebasestorage.app",
  messagingSenderId: "191622307445",
  appId: "1:191622307445:web:f7073db95fe863ee73a23c",
  measurementId: "G-8BVTVWY13D"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);
export default app;

// เรียกก่อน sign-in ทุกครั้ง ตามค่า remember (true=local, false=session)
export async function configureAuthPersistence(remember = true) {
  await setPersistence(auth, remember ? browserLocalPersistence : browserSessionPersistence);
}
