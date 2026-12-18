import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCO2TEyOwBagzQOR1BBc17JIxmE6c4PbRM",
  authDomain: "contact-book-react-dea81.firebaseapp.com",
  projectId: "contact-book-react-dea81",
  storageBucket: "contact-book-react-dea81.firebasestorage.app",
  messagingSenderId: "334202823343",
  appId: "1:334202823343:web:0d66b9637630bd9cffea5a"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export default db;