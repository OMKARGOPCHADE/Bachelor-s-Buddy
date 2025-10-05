import { initializeApp } from "firebase/app";
const firebaseConfig = {
  apiKey: "AIzaSyCML26wc6Tfw3KskczfeP0R160j4JCYuv0",
  authDomain: "bachelor-s--buddy.firebaseapp.com",
  projectId: "bachelor-s--buddy",
  storageBucket: "bachelor-s--buddy.firebasestorage.app",
  messagingSenderId: "84953640639",
  appId: "1:84953640639:web:eb3a3aaba799d3bbd3600a",
  databaseURL:"https://bachelor-s--buddy-default-rtdb.firebaseio.com/"
};

// Initialize Firebase
export const app = initializeApp(firebaseConfig);