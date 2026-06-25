# 🔧 Setup Backend - Firebase Configuration

## ❌ Vấn đề hiện tại
Backend API không thể thêm/sửa/xóa sản phẩm vì **Firebase Admin SDK chưa được cấu hình**.

**Lỗi phổ biến:** `Failed to parse private key: Error: Invalid PEM formatted message.`

---

## ✅ Cách sửa (2 phương pháp)

### 🚀 Phương pháp 1: Sử dụng Setup Script (Đơn giản nhất) ⭐

**Bước 1:** Lấy Firebase Service Account Key
1. Mở [Firebase Console](https://console.firebase.google.com)
2. Chọn project **appez1**
3. Vào **Project Settings** (⚙️ icon góc phải)
4. Chọn tab **Service Accounts**
5. Click **Generate New Private Key** → Tải file JSON xuống

**Bước 2:** Chạy setup script
```bash
cd backend_api
node setup-firebase.js <đường-dẫn-đến-file.json>
```

**Ví dụ:**
```bash
# Windows
node setup-firebase.js C:\Users\kytal\Downloads\appez1-firebase-adminsdk-xxxxx.json

# Mac/Linux
node setup-firebase.js ~/Downloads/appez1-firebase-adminsdk-xxxxx.json
```

**Script sẽ tự động:**
- ✅ Đọc file JSON
- ✅ Parse credentials
- ✅ Tạo file `.env` đúng format
- ✅ Hiển thị thông tin confirm

---

### 📝 Phương pháp 2: Thủ công (Nếu script có vấn đề)

**Bước 1-5:** Tải Firebase JSON (giống phương pháp 1)

**Bước 2:** Mở file JSON với text editor (Notepad, VS Code)

**Bước 3:** Copy thông tin vào file `.env`:

Tìm trong JSON:
```json
{
  "type": "service_account",
  "project_id": "appez1",
  "private_key_id": "...",
  "private_key": "-----BEGIN PRIVATE KEY-----\nMIIEvQIB...",
  "client_email": "firebase-adminsdk-xxxxx@appez1.iam.gserviceaccount.com",
  ...
}
```

Điền vào `.env`:
```env
FIREBASE_PROJECT_ID=appez1
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@appez1.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nMIIEvQIB...\n-----END PRIVATE KEY-----\n"
```

### ⚠️ Lưu ý quan trọng:

**Private Key Format:**
- ✅ Copy **nguyên bản** từ JSON file
- ✅ Chuỗi sẽ có `\n` (2 ký tự backslash + n)
- ✅ Không sửa đổi bất cứ gì
- ✅ Bao quanh bằng dấu ngoặc kép: `"..."`

**SAI ❌**
```env
FIREBASE_PRIVATE_KEY=-----BEGIN PRIVATE KEY-----
MIIEvQIB...
-----END PRIVATE KEY-----
```

**ĐÚNG ✅**
```env
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nMIIEvQIB...\n-----END PRIVATE KEY-----\n"
```

---

## 🧪 Test Firebase Connection

Sau khi cấu hình, restart backend:
```bash
node server.js
```

Nếu thành công, sẽ thấy:
```
✅ Firebase Admin SDK đã được khởi tạo thành công.
   Project: appez1
   Email: firebase-adminsdk-xxxxx@appez1.iam.gserviceaccount.com
🚀 Server is running on port 5000
```

---

## 🔍 Troubleshooting

### "Failed to parse private key"
- ❌ Private key format sai
- ✅ Solution: Copy nguyên bản từ JSON, không sửa
- ✅ Hoặc dùng setup script tự động

### "FIREBASE_PROJECT_ID is not configured"
- ❌ `.env` file chưa có hoặc thiếu giá trị
- ✅ Solution: Follow bước 1-2 ở trên

### "Permission denied" khi thêm sản phẩm
- ❌ Firestore Rules quá hạn chế
- ✅ Solution: Kiểm tra Firestore Rules trong Firebase Console

### File `.env` không được load
- ❌ dotenv package chưa cài?
- ✅ Solution: `npm install dotenv`

---

## 📊 Verify Setup

Test API sau khi Firebase được cấu hình:

```bash
# Terminal 1: Backend
cd backend_api && node server.js

# Terminal 2: Test API
curl -X POST http://localhost:5000/api/products \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","price":10000,"quantity":5,"category":"Test"}'
```

Nếu thành công:
```json
{
  "id": "xxxxx",
  "message": "Đã thêm sản phẩm thành công",
  "product": {...}
}
```

---

## ✅ Bước tiếp theo
1. ✅ Cấu hình Firebase (phương pháp 1 hoặc 2)
2. ✅ Restart backend: `node server.js`
3. ✅ Chạy web admin: `npm run dev`
4. ✅ Thêm sản phẩm → Kiểm tra hoạt động
