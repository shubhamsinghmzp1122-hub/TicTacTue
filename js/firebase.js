import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-auth.js";

import { getDatabase } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyDXUTAIDN9oBwFj9N6zRDl4sRVx3tc4STc",
  authDomain: "tic-tac-toe-onlinex.firebaseapp.com",
  databaseURL: "https://tic-tac-toe-onlinex-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "tic-tac-toe-onlinex",
  storageBucket: "tic-tac-toe-onlinex.firebasestorage.app",
  messagingSenderId: "924586025656",
  appId: "1:924586025656:web:32e2805f80de726fb20a4d"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);
export const rtdb = getDatabase(app);
