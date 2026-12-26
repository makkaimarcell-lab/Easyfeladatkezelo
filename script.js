import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import {
  getFirestore,
  collection,
  addDoc,
  deleteDoc,
  doc,
  updateDoc,
  onSnapshot,
  query,
  where,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

// FIREBASE BEÁLLÍTÁSOK
const firebaseConfig = {
  apiKey: "AIzaSyA92juG_RYS36AZYM9NVoLmlGsDoaIPVx0",
  authDomain: "easy-feladatkezelo.firebaseapp.com",
  projectId: "easy-feladatkezelo",
  storageBucket: "easy-feladatkezelo.firebasestorage.app",
  messagingSenderId: "1083951304432",
  appId: "1:1083951304432:web:aeb8ad3ab1c4c842423c35"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();

// A teendő-eseménykezelők és onAuthStateChanged a korábbi saját kódod szerint maradjanak
// (a messaging, getToken, VAPID és 208. sor utáni hibás addEventListener nélkül).