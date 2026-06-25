import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

// Firebase config lấy từ project appez1
const firebaseConfig = {
  apiKey: 'AIzaSyBzNZ-Te-NHRhLChhlJTCIavcgzq9MYdDg',
  authDomain: 'appez1.firebaseapp.com',
  projectId: 'appez1',
  storageBucket: 'appez1.firebasestorage.app',
  messagingSenderId: '430992576749',
  appId: '1:430992576749:web:1644c913b01f47ec67fce4',
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export default app;
