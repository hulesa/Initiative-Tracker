import { initializeApp } from "firebase/app"
import { getAuth } from "firebase/auth"
import { getFirestore } from "firebase/firestore"

const firebaseConfig = {
  apiKey: "AIzaSyAeTnnr7yKbqVar6N4ZmUbhNKl3FXJmzNs",
  authDomain: "initiative-tracker-68a87.firebaseapp.com",
  projectId: "initiative-tracker-68a87",
  storageBucket: "initiative-tracker-68a87.firebasestorage.app",
  messagingSenderId: "250812738782",
  appId: "1:250812738782:web:9eff173444b2a2ee00664f",
  measurementId: "G-LSQZ4RVBLS"
};

const app = initializeApp(firebaseConfig)

export const auth = getAuth(app)
export const db = getFirestore(app)
