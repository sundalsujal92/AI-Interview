import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyDWANLYExpL_yyWqtTXjs2_wKBi5APJa80",
  authDomain: "stock-trading-sim-58263.firebaseapp.com",
  projectId: "stock-trading-sim-58263",
  storageBucket: "stock-trading-sim-58263.firebasestorage.app",
  messagingSenderId: "981952551313",
  appId: "1:981952551313:web:74f2931ce510fefc5de230",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);