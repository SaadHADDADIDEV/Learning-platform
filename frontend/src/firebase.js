// src/firebase.js
import { initializeApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendEmailVerification,
} from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyDkSACLft3wp2NFmPLYgVbwFQtpY-_fu2A",
  authDomain: "taalim-6728f.firebaseapp.com",
  projectId: "taalim-6728f",
  storageBucket: "taalim-6728f.appspot.com", // ✅ corrigé ici aussi (".app" ➜ ".appspot.com")
  messagingSenderId: "513699096993",
  appId: "1:513699096993:web:2308b4ebb9d840ca29c3e0",
  measurementId: "G-T9YK659B7V"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();

export {
  auth,
  provider,
  signInWithPopup,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendEmailVerification
};
