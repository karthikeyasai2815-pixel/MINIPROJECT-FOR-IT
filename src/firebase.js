import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: import.meta.env.FIREBASE_API_KEY || "AIzaSyDBBsg9EUWCwYRotS6DXXpIjUsjJcDxe6Y",
  authDomain: import.meta.env.FIREBASE_AUTH_DOMAIN || "mini-project-it.firebaseapp.com",
  projectId: import.meta.env.FIREBASE_PROJECT_ID || "mini-project-it",
  storageBucket: import.meta.env.FIREBASE_STORAGE_BUCKET || "mini-project-it.firebasestorage.app",
  messagingSenderId: import.meta.env.FIREBASE_MESSAGING_SENDER_ID || "91051142839",
  appId: import.meta.env.FIREBASE_APP_ID || "1:91051142839:web:342086501e4409edcba732"
};

const app = initializeApp(firebaseConfig)
const auth = getAuth(app)
const db = getFirestore(app)

export { auth, db }
export default app
