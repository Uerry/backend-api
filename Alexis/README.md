# 🛒 Smart Convenience Store - Complete System

A full-stack multi-platform point-of-sale (POS) and store management system with:
- 📱 **Flutter Mobile App** - POS for cashiers on mobile devices
- 💻 **React Web Admin Panel** - Dashboard for management and analytics
- 🔧 **Node.js Backend API** - RESTful API with Firebase integration
- 🔥 **Firebase Firestore** - Real-time database

## 🚀 Quick Start (Windows)

### Option 1: Start All Services at Once

```bash
start-all-services.bat
```

This will:
1. Start Backend API on port 5000
2. Start Web Admin on port 5173  
3. Start Flutter app on emulator/device

### Option 2: Start Individual Services

**Terminal 1 - Backend API:**
```bash
start-backend.bat
# or: cd backend_api && npm start
```

**Terminal 2 - Web Admin:**
```bash
start-web-admin.bat
# or: cd web_admin && npm run dev
```

**Terminal 3 - Flutter App:**
```bash
start-flutter.bat
# or: cd store_manage && flutter run
```

## 📋 Prerequisites

Before running, install:

- **Node.js** v16+ - [Download](https://nodejs.org)
- **Flutter SDK** - [Download](https://flutter.dev/docs/get-started/install)
- **Android Studio** (for Flutter Android development)
- **Git** (optional, for version control)

## 📚 Documentation

- **[INTEGRATION_GUIDE.md](./INTEGRATION_GUIDE.md)** - Complete integration guide with detailed setup instructions
- **[backend_api/SETUP.md](./backend_api/SETUP.md)** - Backend-specific setup instructions

## 🔧 Project Structure

```
Alexis/
├── backend_api/              # Node.js Express API Server
│   ├── server.js            # Main entry point
│   ├── .env                 # Configuration (Firebase credentials)
│   ├── config/              # Configuration files
│   ├── controllers/         # Business logic
│   ├── routes/              # API endpoints
│   └── package.json         # Dependencies
│
├── web_admin/               # React Web Admin Panel
│   ├── src/
│   │   ├── pages/          # Admin pages (Dashboard, Products, Orders, etc.)
│   │   ├── components/     # Reusable UI components
│   │   └── services/       # API client services
│   ├── package.json        # Dependencies
│   └── vite.config.js      # Build configuration
│
├── store_manage/            # Flutter Mobile App
│   ├── lib/
│   │   ├── main.dart       # App entry point
│   │   ├── screens/        # Mobile screens
│   │   ├── services/       # API & Firebase services
│   │   └── models/         # Data models
│   ├── pubspec.yaml        # Flutter dependencies
│   └── android/            # Android native code
│
├── INTEGRATION_GUIDE.md     # 📖 Detailed integration guide
├── start-all-services.bat   # 🚀 Start all services (Windows)
├── start-backend.bat        # Start backend only
├── start-web-admin.bat      # Start web admin only
└── start-flutter.bat        # Start Flutter app only
```

## 🌐 Access Points

Once all services are running:

- **Backend API**: http://localhost:5000
  - Test: http://localhost:5000/api/products
  
- **Web Admin**: http://localhost:5173
  - Dashboard, Products, Orders, Reports, Employees

- **Flutter App**: Running on emulator/device
  - Mobile POS interface, Inventory, Orders, Chat

- **Firebase Console**: https://console.firebase.google.com
  - Real-time database management

## ⚙️ Configuration

### Backend (.env)

```env
PORT=5000
FIREBASE_PROJECT_ID=appez1
FIREBASE_CLIENT_EMAIL=...
FIREBASE_PRIVATE_KEY="..."
GEMINI_API_KEY=...
```

### Frontend API Config

- **Web Admin**: `web_admin/src/services/api-config.js`
- **Flutter**: `store_manage/lib/services/api_service.dart`

Both automatically detect:
- Android Emulator: `http://10.0.2.2:5000/api`
- Web/iOS: `http://localhost:5000/api`

## 🧪 Testing

### Test Backend

```bash
# Check if running
curl http://localhost:5000

# Get products
curl http://localhost:5000/api/products

# Create order
curl -X POST http://localhost:5000/api/orders \
  -H "Content-Type: application/json" \
  -d '{"items": [...], "total": 20000}'
```

### Test Web Admin

1. Open http://localhost:5173
2. Navigate to Products page
3. Try creating/updating products
4. Check Reports for real-time analytics

### Test Flutter App

1. Run app on emulator
2. Navigate through screens
3. Check console logs: `flutter logs`
4. Try creating/purchasing products

## 📡 API Endpoints

| Service | Endpoints |
|---------|-----------|
| **Products** | `GET/POST /api/products`, `PUT/DELETE /api/products/:id` |
| **Orders** | `GET/POST /api/orders`, `GET /api/orders/daily?date=...` |
| **Chatbot** | `POST /api/chatbot` (AI-powered) |
| **Reports** | `GET /api/reports/{summary,daily,monthly,top-products,revenue-chart}` |
| **Employees** | `GET/POST/PUT/DELETE /api/employees` |

See [INTEGRATION_GUIDE.md](./INTEGRATION_GUIDE.md) for full endpoint documentation.

## 🐛 Troubleshooting

### Backend Won't Start
- ❌ Error: `FIREBASE_PROJECT_ID not configured`
  - ✅ Solution: Add Firebase credentials to `.env`
  
- ❌ Error: `Port 5000 already in use`
  - ✅ Solution: `netstat -ano | findstr :5000` then `taskkill /PID <PID> /F`

### Web Admin Shows Blank Page
- ❌ Symptom: Backend fallback to Firestore REST
  - ✅ Solution: Start backend first with `npm start`
  - ✅ Clear browser cache: Ctrl+Shift+Delete, refresh

### Flutter App Connection Refused
- ❌ Android Emulator: Can't reach localhost
  - ✅ Solution: Use `10.0.2.2` instead (already configured)
  
- ❌ Physical Device: Can't connect
  - ✅ Solution: Use device IP `192.168.x.x:5000` or use same WiFi

### Port Already in Use

Windows:
```batch
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

Mac/Linux:
```bash
lsof -i :5000
kill -9 <PID>
```

## 🛠️ Development

### Hot Reload

- **Flutter**: Press `r` in terminal
- **Web Admin**: Auto-reloads on file change
- **Backend**: Requires manual restart

### Adding New Features

1. **Backend Controller**: `backend_api/controllers/<feature>Controller.js`
2. **Backend Routes**: `backend_api/routes/<feature>Routes.js`
3. **Web Service**: `web_admin/src/services/api.js`
4. **Flutter Service**: `store_manage/lib/services/api_service.dart`

### Database Schema

Collections in Firebase Firestore:
- `products` - Store inventory
- `orders` - Sales transactions
- `employees` - Staff management
- `reports` - Analytics data

## 📊 Key Features

✅ **Multi-Platform UI**
- Mobile app for on-the-go sales
- Web dashboard for management
- Real-time synchronization

✅ **POS System**
- Quick order creation
- Payment tracking
- Inventory management

✅ **Analytics**
- Daily/monthly reports
- Revenue tracking
- Top products analysis
- Staff performance

✅ **Smart Features**
- AI Chatbot (Gemini)
- Real-time inventory
- Order history
- Employee management

## 🤝 Contributing

1. Create feature branch: `git checkout -b feature/your-feature`
2. Make changes
3. Test all three services
4. Commit: `git commit -am 'Add feature'`
5. Push: `git push origin feature/your-feature`

## 📝 License

This project is proprietary - Smart Convenience Store Management System

## 📞 Support

For issues:
1. Check [INTEGRATION_GUIDE.md](./INTEGRATION_GUIDE.md) troubleshooting section
2. Review service logs in terminal
3. Check browser console (F12) for web errors
4. Run `flutter logs` for app debugging

---

**Version:** 2.0  
**Last Updated:** December 2024  
**Status:** ✅ Production Ready
