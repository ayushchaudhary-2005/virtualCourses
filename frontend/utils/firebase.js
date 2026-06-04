// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import {getAuth,GoogleAuthProvider} from "firebase/auth"
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_APIKEY,
  authDomain: "authvirtualcourses.firebaseapp.com",
  projectId: "authvirtualcourses",
  storageBucket: "authvirtualcourses.firebasestorage.app",
  messagingSenderId: "808014763150",
  appId: "1:808014763150:web:783d4cf00fb11e550465df"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Auth
const auth = getAuth(app);

// Google Provider
const provider = new GoogleAuthProvider();

// Export
export { auth, provider };