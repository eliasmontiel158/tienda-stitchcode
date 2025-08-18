

  // Import the functions you need from the SDKs you need
  import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
  //import { getAnalytics } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-analytics.js";
  import { getFirestore } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";
  // TODO: Add SDKs for Firebase products that you want to use
  // https://firebase.google.com/docs/web/setup#available-libraries
  import { getAuth } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";
  // Your web app's Firebase configuration
  // For Firebase JS SDK v7.20.0 and later, measurementId is optional
  const firebaseConfig = {
    apiKey: "AIzaSyBoKf5K4IwfJ04yUQ8L_A3hedbo0UID_ag",
    authDomain: "stitchcode01.firebaseapp.com",
    projectId: "stitchcode01",
    storageBucket: "stitchcode01.firebasestorage.app",
    messagingSenderId: "32324834335",
    appId: "1:32324834335:web:a3016fc7d4728761d4f12a",
    measurementId: "G-CGHWVBX5ZC"
  };
  const app = initializeApp(firebaseConfig);
  export const auth = getAuth(app);
  // Initialize Firebase
 
  //export const analytics = getAnalytics(app);
  export const db = getFirestore(app);




