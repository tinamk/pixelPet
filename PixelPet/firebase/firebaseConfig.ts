import 'react-native-url-polyfill/auto';
import { initializeApp, FirebaseApp } from 'firebase/app';
import { getAuth, Auth } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';

// Firebase configuration
interface FirebaseConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
}

const firebaseConfig: FirebaseConfig = {
  apiKey: "AIzaSyBaADWU3yJJbZgYvwbzJ598JZHqbeKBpgQ",
  authDomain: "pixelpet-17915.firebaseapp.com",
  projectId: "pixelpet-17915",
  storageBucket: "pixelpet-17915.firebasestorage.app",
  messagingSenderId: "678379800095",
  appId: "1:678379800095:android:7bc0840423823946def72a"
};

// Initialize firebase
const app: FirebaseApp = initializeApp(firebaseConfig);
const auth: Auth = getAuth(app);
const db: Firestore = getFirestore(app);

export { app, auth, db };