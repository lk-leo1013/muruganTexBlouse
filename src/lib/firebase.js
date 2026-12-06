import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyBEJe3kv5P70F0D6rQUDkua9NE8clySiqU",
  authDomain: "murugantexblouse.firebaseapp.com",
  projectId: "murugantexblouse",
  storageBucket: "murugantexblouse.firebasestorage.app",
  messagingSenderId: "156085807507",
  appId: "1:156085807507:web:643582904204a7b9316066",
  measurementId: "G-143C2LQKHR"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const storage = getStorage(app);
