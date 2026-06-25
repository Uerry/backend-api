// API Configuration
// Switch between Backend API and Firestore REST API

const API_CONFIG = {
  // Use 'backend' for backend API (needs Firebase Admin SDK)
  // Use 'firestore-rest' for direct Firestore REST API (works without backend)
  MODE: 'backend', // Change to 'firestore-rest' if backend is unavailable
  
  BACKEND_URL: 'http://localhost:5000/api',
  FIRESTORE_API_KEY: 'AIzaSyBzNZ-Te-NHRhLChhlJTCIavcgzq9MYdDg',
  FIRESTORE_PROJECT_ID: 'appez1',
};

export default API_CONFIG;
