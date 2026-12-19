// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBKXd6nChcMCDGr_q9iof4FndbaMN3dq_A",
  authDomain: "waitless-digital-token-system.firebaseapp.com",
  projectId: "waitless-digital-token-system",
  storageBucket: "waitless-digital-token-system.firebasestorage.app",
  messagingSenderId: "199565926238",
  appId: "1:199565926238:web:8004af36d5107fb325b9cf",
  measurementId: "G-KVW58VK05L"
};
const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

export default app;