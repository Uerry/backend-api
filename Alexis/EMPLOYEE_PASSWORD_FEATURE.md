# 🔐 Employee Password Management System

## ✨ Tính năng mới (Cập nhật May 2, 2026)

### 🎯 Tóm tắt
Hệ thống quản lý nhân viên hiện đã hỗ trợ **tạo mật khẩu tự động** và **gửi email thông báo** cho nhân viên mới.

---

## 📋 Thay đổi chi tiết

### Backend (`backend_api/`)

#### ✅ Packages thêm
- `generate-password` - Sinh mật khẩu ngẫu nhiên an toàn
- `bcryptjs` - Hash password trước khi lưu
- `nodemailer` - Gửi email

#### ✅ Files mới
- `services/emailService.js` - Email service (gửi welcome & reset password emails)
- `EMAIL_SETUP.md` - Hướng dẫn cấu hình SMTP

#### ✅ Files sửa
- `controllers/employeeController.js`:
  - `createEmployee()`: Thêm hàm sinh password + hash + gửi email
  - `resetPassword()`: Hàm mới để reset mật khẩu (tạo mật khẩu mới + gửi email)
  
- `routes/employeeRoutes.js`:
  - Thêm route: `PUT /api/employees/:id/reset-password`

- `.env`:
  - Thêm SMTP config (SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, EMAIL_FROM, STORE_NAME)

#### ✅ Endpoints API
```
POST   /api/employees
       Request: { name, email, phone, role, status }
       Response: { message, id, email, emailSent: true }
       ✨ Tạo nhân viên + gửi email mật khẩu tạm thời

PUT    /api/employees/:id/reset-password
       Response: { message, email, name }
       ✨ Reset mật khẩu + gửi email thông báo
```

---

### Frontend (`web_admin/`)

#### ✅ Files sửa
- `src/services/api.js`:
  - Thêm method: `EmployeeService.resetPassword(id)`

- `src/pages/Employees.jsx`:
  - Import `RotateCw` icon từ lucide-react
  - Hàm mới: `handleResetPassword()` 
  - Thêm nút 🔄 "Reset Password" cho mỗi nhân viên
  - Cập nhật notification về mật khẩu tạm thời được gửi email

---

## 🚀 Cách sử dụng

### 1️⃣ Tạo nhân viên mới
```
Web Admin → Nhân viên → Thêm Nhân Viên
  ↓
Điền: Tên, Email, SĐT, Vai trò
  ↓
Backend:
  - Sinh password tạm thời (12 ký tự)
  - Hash password
  - Lưu vào Firestore
  - Gửi email
  ↓
Nhân viên nhận email với password tạm thời
```

### 2️⃣ Reset mật khẩu (quên/đặt lại)
```
Web Admin → Nhân viên → Bảng danh sách
  ↓
Tìm nhân viên → Nhấn nút 🔄 Reset Password
  ↓
Confirm hộp thoại
  ↓
Backend:
  - Sinh password mới (12 ký tự)
  - Hash password
  - Cập nhật Firestore
  - Gửi email thông báo
  ↓
Nhân viên nhận email với password mới
```

---

## ⚙️ Cấu hình

### Bắt buộc: Cấu hình SMTP trong `.env`

**Ví dụ Gmail:**
```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=store@gmail.com
SMTP_PASS=abcd efgh ijkl mnop
EMAIL_FROM=store@gmail.com
STORE_NAME=Smart Convenience Store
```

👉 **Xem chi tiết:** `backend_api/EMAIL_SETUP.md`

---

## 🔄 Flow Diagram

```
┌─────────────────────────────────────────────────────────┐
│              Tạo Nhân Viên Mới                          │
└──────────────────────┬──────────────────────────────────┘
                       │
                       ▼
            ┌──────────────────────┐
            │  Backend API         │
            │  - Generate Password │
            │  - Hash & Save DB    │
            │  - Send Email        │
            └──────────┬───────────┘
                       │
         ┌─────────────┼─────────────┐
         ▼             ▼             ▼
    ┌────────┐  ┌────────────┐  ┌─────────┐
    │Database│  │Email Queue │  │Response │
    │ Saved  │  │ Sent Email │  │  ✅     │
    └────────┘  └────────────┘  └─────────┘
                       │
                       ▼
            ┌──────────────────────┐
            │  Nhân Viên           │
            │  Nhận email + mật khẩu
            └──────────────────────┘
```

---

## 📊 Firestore Schema

### Users Collection
```
{
  name: "Nguyễn Văn A",
  email: "nhanvien@store.com",
  phone: "0901234567",
  role: "cashier",           // admin | cashier
  status: "active",          // active | inactive
  password: "$2a$10...",     // bcrypt hash
  passwordChangedAt: null,   // null = chưa đổi, ISO timestamp = đã đổi
  createdAt: "2024-05-02T10:30:00.000Z",
  updatedAt: "2024-05-02T10:30:00.000Z"
}
```

---

## 🔐 Security

✅ **Passwords:**
- Bcrypt hashing (10 rounds)
- Random generation (12 characters)
- Never returned to client

✅ **Email:**
- TLS/STARTTLS encryption
- App Password (không mật khẩu thực)
- Sent only once

✅ **Database:**
- Password hash không khôi phục được
- `passwordChangedAt` track lần đổi gần nhất
- Firestore security rules kiểm soát access

---

## 📈 Next Steps (Future Enhancements)

- [ ] Login/Authentication system
- [ ] Password expiration policy
- [ ] Email verification
- [ ] 2FA support
- [ ] Audit logs for password changes
- [ ] Bulk employee import with email
- [ ] Email templates customization
- [ ] Multi-language email support

---

## ❓ FAQ

**Q: Nhân viên không nhận email?**
A: Kiểm tra config `.env` và thử reset lại backend.

**Q: Password format là gì?**
A: Random 12 characters (uppercase, lowercase, numbers). Ví dụ: `Ax7KmPq2Rt9Z`

**Q: Có thể sử dụng lại password?**
A: Không, mỗi lần reset là password mới hoàn toàn.

**Q: Email gửi từ đâu?**
A: Từ address trong `EMAIL_FROM` config (.env)

**Q: Bao lâu email tới?**
A: Thường dưới 1 phút (phụ thuộc provider)

---

**Version:** 2.1.0  
**Release Date:** May 2, 2026  
**Status:** ✅ Production Ready
