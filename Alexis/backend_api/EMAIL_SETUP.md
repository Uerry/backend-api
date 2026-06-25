# 📧 Email Configuration Guide

Hệ thống tạo tài khoản nhân viên hiện đã hỗ trợ **gửi mật khẩu tạm thời qua email**.

## 🔧 Cấu hình SMTP

### Cách 1: Sử dụng Gmail (Đơn giản nhất)

#### Bước 1: Tạo "App Password" trong Gmail

1. Truy cập: https://myaccount.google.com/apppasswords
2. Chọn **Mail** → **Windows Computer** (hoặc thiết bị của bạn)
3. Google sẽ sinh một mật khẩu 16 ký tự
4. **Copy** mật khẩu này

#### Bước 2: Cập nhật `.env`

Chỉnh sửa `backend_api/.env`:

```env
# Email Config (for sending password to employees)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-16-character-app-password
EMAIL_FROM=your-email@gmail.com
STORE_NAME=Smart Convenience Store
```

**Ví dụ:**
```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=store@gmail.com
SMTP_PASS=abcd efgh ijkl mnop
EMAIL_FROM=store@gmail.com
STORE_NAME=Store Alexis
```

#### Bước 3: Restart Backend

```bash
cd backend_api
npm start
```

---

### Cách 2: Sử dụng Email Provider Khác

Nếu không dùng Gmail, chỉnh sửa `.env` với thông tin SMTP của provider:

#### Outlook/Hotmail:
```env
SMTP_HOST=smtp.outlook.com
SMTP_PORT=587
SMTP_USER=your-email@outlook.com
SMTP_PASS=your-password
```

#### SendGrid:
```env
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_USER=apikey
SMTP_PASS=SG.your-sendgrid-api-key
```

#### AWS SES:
```env
SMTP_HOST=email-smtp.region.amazonaws.com
SMTP_PORT=587
SMTP_USER=your-ses-username
SMTP_PASS=your-ses-password
```

---

## ✅ Kiểm tra Cấu hình

### Cách 1: Kiểm tra tự động

Khi backend khởi động, nó sẽ tự động test kết nối email:

```bash
$ npm start
...
✅ Email service ready
```

Nếu thấy lỗi:
```
❌ Email service error: ...
```

Hãy kiểm tra lại cấu hình `.env`.

### Cách 2: Test Manual (Optional)

Tạo file `test-email.js` trong `backend_api`:

```javascript
const emailService = require('./services/emailService');

emailService.sendWelcomeEmail(
  'your-test-email@gmail.com',
  'Nguyễn Văn A',
  'TempPassword123!',
  'cashier'
).then(() => {
  console.log('✅ Email sent successfully!');
  process.exit(0);
}).catch(err => {
  console.error('❌ Error:', err.message);
  process.exit(1);
});
```

Chạy:
```bash
node test-email.js
```

---

## 🎯 Cách hoạt động

### Khi tạo nhân viên mới:

1. **Admin** tạo nhân viên qua Web Admin
2. **Backend** sinh mật khẩu tạm thời ngẫu nhiên (12 ký tự)
3. **Email** được gửi tới email nhân viên với:
   - Email (tên đăng nhập)
   - Mật khẩu tạm thời
   - Hướng dẫn đăng nhập
4. **Nhân viên** đăng nhập lần đầu và đổi mật khẩu

### Khi reset mật khẩu:

1. **Admin** nhấn nút 🔄 "Reset Password" trong danh sách nhân viên
2. **Backend** sinh mật khẩu tạm thời mới
3. **Email** thông báo được gửi tới nhân viên
4. **Nhân viên** dùng mật khẩu mới để đăng nhập

---

## ⚠️ Troubleshooting

### ❌ "Could not send email"

**Nguyên nhân:** Cấu hình SMTP sai

**Giải pháp:**
- Kiểm tra `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`
- Đảm bảo email account cho phép "Less secure apps" (Gmail) hoặc use App Password
- Check firewall có block port 587 không

### ❌ "Gmail login failed"

**Giải pháp:**
- Gmail **không cho** dùng mật khẩu thường
- Phải dùng **App Password** (16 ký tự)
- Truy cập: https://myaccount.google.com/apppasswords

### ❌ "Email sent but not received"

**Giải pháp:**
- Check thư Spam/Junk
- Verify email address không có typo
- Kiểm tra email account có bị disable không

---

## 📝 Mẫu Email

Nhân viên sẽ nhận được email với format:

```
Subject: [Smart Convenience Store] Tài khoản nhân viên của bạn đã được tạo

---

🎉 Chào mừng!

Xin chào Nguyễn Văn A,

Tài khoản của bạn đã được tạo thành công tại Smart Convenience Store.
Bạn được gán vai trò: 👨‍💼 Quản trị viên

📧 Email (Tên đăng nhập): nhanvien@store.com
🔐 Mật khẩu tạm thời: TempPass123!

⚠️ QUAN TRỌNG: Mật khẩu này chỉ sử dụng một lần. 
Sau khi đăng nhập, vui lòng đổi mật khẩu thành mật khẩu riêng của bạn.

---

Các bước tiếp theo:
1️⃣ Vào hệ thống quản lý
2️⃣ Đăng nhập bằng email và mật khẩu trên
3️⃣ Đổi mật khẩu thành mật khẩu bảo mật hơn
4️⃣ Bắt đầu làm việc

Nếu bạn có bất kỳ vấn đề nào, vui lòng liên hệ với quản trị viên hệ thống.
```

---

## 🔐 Security Notes

✅ **Mật khẩu được:**
- Hash với bcryptjs trước khi lưu
- Chỉ gửi email một lần
- Được yêu cầu thay đổi lần đầu đăng nhập

✅ **Email Config:**
- Lưu trong `.env` (không push lên Git)
- Sử dụng App Password (không mật khẩu thực)
- SMTP connection bảo mật (TLS)

✅ **Production:**
- Sử dụng managed email service (SendGrid, AWS SES)
- Implement rate limiting (tránh abuse)
- Log tất cả email được gửi
- Monitor bounce/failure rates

---

## 📞 Support

Nếu cần giúp:
1. Kiểm tra logs: `npm start` (xem console output)
2. Verify `.env` configuration
3. Test email provider settings độc lập
4. Check firewall/ISP không block port 25/465/587

---

**Last Updated:** May 2, 2026
