
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyCWn5uIEeNRGQdAMFQENldCA2hoXzR6jU0",
  authDomain: "rnpl-season-2-admin.firebaseapp.com",
  projectId: "rnpl-season-2-admin",
  storageBucket: "rnpl-season-2-admin.firebasestorage.app",
  messagingSenderId: "588178167049",
  appId: "1:588178167049:web:2db97b04ed9d075e29efd8",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
