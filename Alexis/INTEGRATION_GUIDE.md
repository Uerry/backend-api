# 🛒 Smart Convenience Store - Integration Guide

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                                                                 │
│  ┌──────────────┐   ┌──────────────┐   ┌──────────────┐       │
│  │   Flutter    │   │  React Web   │   │   Backend    │       │
│  │   Mobile     │   │    Admin     │   │   API Node   │       │
│  │     App      │   │      UI      │   │    Express   │       │
│  └──────────────┘   └──────────────┘   └──────────────┘       │
│         ↓                 ↓                     ↓                │
│         └─────────────────┴─────────────────────┘               │
│                          ↓                                      │
│                  ┌───────────────┐                             │
│                  │   Firebase    │                             │
│                  │  Firestore DB │                             │
│                  └───────────────┘                             │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

## Project Structure

```
Alexis/
├── backend_api/              # Node.js Express API
│   ├── server.js            # Main entry point (Port 5000)
│   ├── .env                 # Firebase credentials
│   ├── package.json         # Dependencies
│   ├── config/
│   │   └── firebase.js      # Firebase Admin SDK config
│   ├── controllers/         # Business logic
│   │   ├── productController.js
│   │   ├── orderController.js
│   │   ├── chatbotController.js
│   │   ├── reportController.js
│   │   └── employeeController.js
│   └── routes/              # API endpoints
│       ├── productRoutes.js
│       ├── orderRoutes.js
│       ├── chatbotRoutes.js
│       ├── reportRoutes.js
│       └── employeeRoutes.js
│
├── store_manage/            # Flutter Mobile App
│   ├── pubspec.yaml         # Flutter dependencies
│   ├── lib/
│   │   ├── main.dart        # App entry point
│   │   ├── services/
│   │   │   ├── api_service.dart       # API client
│   │   │   ├── firebase_service.dart
│   │   │   └── auth_service.dart
│   │   ├── models/          # Data models
│   │   └── screens/         # UI screens
│   └── android/             # Android native config
│
└── web_admin/               # React Web Admin Panel
    ├── package.json         # npm dependencies
    ├── vite.config.js       # Vite bundler config
    ├── src/
    │   ├── main.jsx         # App entry point
    │   ├── App.jsx          # Root component
    │   ├── services/
    │   │   ├── api.js               # API client
    │   │   ├── api-config.js        # API configuration
    │   │   ├── firebase.js
    │   │   └── firestore-rest.js
    │   ├── pages/           # Pages/components
    │   └── components/      # Reusable components
    └── public/              # Static assets
```

## Prerequisites

Before starting, ensure you have:

- **Node.js** (v16+) - Backend API
- **Flutter SDK** (v3.0+) - Mobile app
- **Git** - Version control
- **Firebase Project** - Database and authentication (appez1)
- **Android Studio** or **Xcode** - Mobile development
- **VS Code** or **IDE** of choice

## Setup Instructions

### 1️⃣ Backend API Setup

#### Step 1: Install Dependencies

```bash
cd backend_api
npm install
```

#### Step 2: Configure Environment Variables

Edit `.env` file with Firebase credentials:

```env
PORT=5000

# Firebase Firestore Configuration
# Get from Firebase Console > Project Settings > Service Accounts
FIREBASE_PROJECT_ID=appez1
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-fbsvc@appez1.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"

# Gemini API Key (for chatbot)
GEMINI_API_KEY=your_gemini_api_key_here
```

**How to get Firebase credentials:**
1. Go to [Firebase Console](https://console.firebase.google.com)
2. Select project `appez1`
3. Settings > Service Accounts > Generate New Private Key
4. Copy the JSON content to `.env`

#### Step 3: Start Backend Server

```bash
npm start
# Output: 🚀 Server is running on port 5000
```

**Verify:** Open [http://localhost:5000](http://localhost:5000) - should show:
```json
{ "message": "Smart Convenience Store API is running!", "version": "2.0" }
```

---

### 2️⃣ Web Admin Panel Setup

#### Step 1: Install Dependencies

```bash
cd web_admin
npm install
```

#### Step 2: Verify API Configuration

Check `src/services/api-config.js`:

```javascript
const API_CONFIG = {
  MODE: 'backend',  // Use 'firestore-rest' as fallback
  BACKEND_URL: 'http://localhost:5000/api',
  FIRESTORE_API_KEY: 'AIzaSyBzNZ-Te-NHRhLChhlJTCIavcgzq9MYdDg',
  FIRESTORE_PROJECT_ID: 'appez1',
};
```

#### Step 3: Start Development Server

```bash
npm run dev
# Output: ➜ Local: http://localhost:5173/
```

**Verify:** Open [http://localhost:5173](http://localhost:5173) - should load the web admin UI

---

### 3️⃣ Flutter Mobile App Setup

#### Step 1: Get Dependencies

```bash
cd store_manage
flutter pub get
```

#### Step 2: Configure API Base URL

The app automatically configures the base URL based on platform:

```dart
// In lib/services/api_service.dart
static String get _baseUrl {
  if (kIsWeb) {
    return 'http://localhost:5000/api';
  }
  if (Platform.isAndroid) {
    return 'http://10.0.2.2:5000/api';  // Android emulator localhost
  }
  return 'http://localhost:5000/api';
}
```

#### Step 3: Run on Emulator/Device

**Android Emulator:**
```bash
flutter emulators --launch Pixel_5  # or your emulator name
flutter run
```

**Physical Device:**
```bash
flutter run
```

**Web (Flutter Web):**
```bash
flutter run -d chrome
```

---

## API Endpoints

### Products (`/api/products`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | Get all products |
| POST | `/` | Create new product |
| GET | `/:id` | Get product by ID |
| PUT | `/:id` | Update product |
| DELETE | `/:id` | Delete product |

**Example:**
```bash
curl http://localhost:5000/api/products
```

### Orders (`/api/orders`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | Get all orders |
| POST | `/` | Create new order |
| GET | `/daily?date=YYYY-MM-DD` | Get orders by date |

**Example:**
```bash
curl http://localhost:5000/api/orders/daily?date=2024-12-01
```

### Chatbot (`/api/chatbot`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/` | Ask chatbot question |

**Request body:**
```json
{ "message": "Hàng nào bán nhiều nhất?" }
```

### Reports (`/api/reports`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/summary` | Get dashboard summary |
| GET | `/daily?date=YYYY-MM-DD` | Get daily report |
| GET | `/monthly?year=YYYY&month=MM` | Get monthly report |
| GET | `/top-products?limit=5&days=30` | Get top selling products |
| GET | `/revenue-chart?days=7` | Get revenue chart data |

### Employees (`/api/employees`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | Get all employees |
| POST | `/` | Create new employee |
| PUT | `/:id` | Update employee |
| DELETE | `/:id` | Delete employee |

---

## Testing Connections

### 1. Test Backend API

```bash
# Test if API is running
curl http://localhost:5000

# Get products
curl http://localhost:5000/api/products

# Create an order
curl -X POST http://localhost:5000/api/orders \
  -H "Content-Type: application/json" \
  -d '{
    "items": [{"productId": "1", "productName": "Coca", "quantity": 2, "price": 10000}],
    "total": 20000,
    "paymentMethod": "cash",
    "staffId": "staff1"
  }'
```

### 2. Test Web Admin

1. Open [http://localhost:5173](http://localhost:5173)
2. Check browser console for API errors (F12)
3. Try navigating to Products page - should load products from API
4. Try creating/updating a product
5. Check Reports page - should show real-time data

### 3. Test Flutter App

1. Run app on emulator/device
2. Check logs: `flutter logs`
3. Navigate to Products screen - should fetch from backend
4. Try creating a new product
5. Check Chatbot screen - should connect to Gemini API

---

## Troubleshooting

### Backend API Issues

**Problem:** "Firebase credentials not configured"
- **Solution:** Check `.env` file has all Firebase credentials
- **Check:** Run `node -e "console.log(process.env.FIREBASE_PROJECT_ID)"`

**Problem:** "CORS error" in frontend
- **Solution:** Backend has CORS enabled. Check it's running on port 5000
- **Command:** Check logs - `npm start` should show `🚀 Server is running on port 5000`

**Problem:** "Port 5000 already in use"
- **Solution:** 
  ```bash
  # Windows
  netstat -ano | findstr :5000
  taskkill /PID <PID> /F
  
  # Mac/Linux
  lsof -i :5000
  kill -9 <PID>
  ```

### Web Admin Issues

**Problem:** "Backend URL not configured"
- **Solution:** Check `web_admin/src/services/api-config.js`
- **Verify:** Should have `BACKEND_URL: 'http://localhost:5000/api'`

**Problem:** "Fallback to Firestore REST"
- **Info:** This is expected if backend is not running
- **Solution:** Start backend first with `npm start`

**Problem:** "Blank page on first load"
- **Solution:** Clear browser cache (Ctrl+Shift+Delete) and refresh

### Flutter App Issues

**Problem:** "Connection refused" on Android emulator
- **Solution:** Use `10.0.2.2` instead of `localhost`
- **Check:** Verify in `lib/services/api_service.dart`
- **Alt:** Use physical device instead (IP: `192.168.x.x:5000`)

**Problem:** "App crashes when fetching products"
- **Solution:** Check network logs - `flutter logs | grep -i network`
- **Fix:** Start backend first before running app

**Problem:** "Chatbot not responding"
- **Solution:** Check `GEMINI_API_KEY` in backend `.env`
- **Alt:** Frontend will show mock response if API not available

---

## Running All Services Together

### Recommended Startup Order

1. **Start Backend API** (needs Firebase credentials)
   ```bash
   cd backend_api
   npm start
   # Wait for: 🚀 Server is running on port 5000
   ```

2. **Start Web Admin** (in new terminal)
   ```bash
   cd web_admin
   npm run dev
   # Open: http://localhost:5173
   ```

3. **Start Flutter App** (in new terminal)
   ```bash
   cd store_manage
   flutter run
   # Select device/emulator
   ```

### All Services Summary

| Service | Port | Command | Status URL |
|---------|------|---------|-----------|
| Backend API | 5000 | `npm start` | http://localhost:5000 |
| Web Admin | 5173 | `npm run dev` | http://localhost:5173 |
| Flutter | Device | `flutter run` | N/A |
| Firebase | Cloud | N/A | https://console.firebase.google.com |

---

## Development Workflow

### Making Changes

1. **Backend Changes**
   - Edit files in `backend_api/`
   - Auto-restart might not work - restart manually
   - Check backend logs for errors

2. **Web Admin Changes**
   - Edit files in `web_admin/src/`
   - Vite auto-reloads browser
   - Check browser console (F12) for errors

3. **Flutter Changes**
   - Edit files in `store_manage/lib/`
   - Hot reload: `r` in terminal
   - Hot restart: `R` in terminal

### Database Changes

- Database is in Firebase Firestore
- Collections: `products`, `orders`, `employees`, `reports`
- Changes are real-time across all apps
- Access: [Firebase Console](https://console.firebase.google.com)

---

## Deployment Checklist

- [ ] Backend API environment variables are secure (use `.env` file)
- [ ] CORS is configured correctly
- [ ] Firebase credentials are valid
- [ ] Gemini API key is active
- [ ] All three services can communicate with each other
- [ ] Database has sample data
- [ ] API endpoints are tested
- [ ] Error handling is implemented
- [ ] Logging is configured
- [ ] Security headers are set

---

## Additional Resources

- [Firebase Console](https://console.firebase.google.com)
- [Gemini API Docs](https://ai.google.dev/docs)
- [Express.js Documentation](https://expressjs.com)
- [React Documentation](https://react.dev)
- [Flutter Documentation](https://flutter.dev/docs)

---

## Support

For issues:
1. Check logs in each service
2. Verify all prerequisites are installed
3. Ensure Firebase credentials are correct
4. Check network connectivity
5. Review API endpoint documentation

---

**Last Updated:** December 2024  
**Version:** 2.0
