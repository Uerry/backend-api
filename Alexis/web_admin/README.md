# 🌐 SmartStore Web Admin

Quản lý cửa hàng online - Admin Dashboard cho hệ thống SmartStore

## ✨ Tính năng
- ✅ Quản lý sản phẩm (thêm/sửa/xóa)
- ✅ Quản lý nhân viên
- ✅ Xem đơn hàng
- ✅ Báo cáo doanh thu
- ✅ Chat AI (Chatbot)
- ✅ Dark mode

---

## 🚀 Cách chạy

### Bước 1: Cài dependencies
```bash
cd web_admin
npm install
```

### Bước 2: Chạy development server
```bash
npm run dev
```

→ Truy cập: **http://localhost:5173**

### Bước 3: Build production
```bash
npm run build
npm run preview
```

---

## 🔗 Kết nối Database

Web Admin hỗ trợ **2 mode**:

### Option 1: Backend API (Recommended)
- Kết nối qua `http://localhost:5000/api`
- Yêu cầu: Backend chạy + Firebase Admin SDK
- Setup: Xem [backend_api/SETUP.md](../backend_api/SETUP.md)

### Option 2: Firestore REST API (Fallback)
- Kết nối trực tiếp Firestore, không cần Backend
- Tự động hoạt động nếu Backend fail
- File config: `src/services/api-config.js`

**Chế độ hiện tại**: Backend API (fallback to Firestore REST)

---

## 🔐 Authentication

- Chỉ **admin role** mới đăng nhập được
- Xác thực qua Firebase Auth (project: appez1)
- Email + Password

---

## 📁 Cấu trúc project
```
src/
  ├── pages/        # Dashboard, Products, Orders, etc.
  ├── components/   # Reusable components
  ├── services/     # API, Firebase config
  ├── App.jsx      # Main app router
  └── main.jsx     # Entry point
```

---

## 🛠️ Stack
- **React 18** + Vite
- **Firebase** (Auth + Firestore)
- **Lucide React** - Icons
- **CSS Variables** - Styling

---

## 📝 Firestore Configuration

Nếu muốn sử dụng Firestore REST API, cấu hình Firestore Rules:

Firebase Console → appez1 → Firestore Rules:

```firestore
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // For development - replace with proper auth in production
    match /{document=**} {
      allow read, write: if true;  // Warning: Public access!
    }
  }
}
```

---

## 🐛 Troubleshooting

**Không thêm được sản phẩm?**
- F12 → Console xem lỗi
- Nếu Firestore error → Kiểm tra Firestore Rules
- Nếu Backend error → Chạy backend server: `node backend_api/server.js`

---

Tạo bởi: [SmartStore Team]
Last updated: 2024
