const nodemailer = require('nodemailer');
require('dotenv').config();

// Tạo transporter (cấu hình email)
const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: false, // true for 465, false for other ports
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
    },
});

/**
 * Gửi email chào mừng với mật khẩu tạm thời cho nhân viên mới
 * @param {string} email - Email của nhân viên
 * @param {string} name - Tên nhân viên
 * @param {string} tempPassword - Mật khẩu tạm thời
 * @param {string} role - Vai trò (admin/cashier)
 */
exports.sendWelcomeEmail = async (email, name, tempPassword, role) => {
    try {
        const storeName = process.env.STORE_NAME || 'Smart Convenience Store';
        
        const htmlContent = `
            <!DOCTYPE html>
            <html dir="ltr" lang="en">
            <head>
                <meta charset="UTF-8">
                <style>
                    body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; }
                    .container { max-width: 500px; margin: 0 auto; padding: 20px; }
                    .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; border-radius: 10px 10px 0 0; text-align: center; }
                    .content { background: #f8f9fa; padding: 30px; border-radius: 0 0 10px 10px; }
                    .welcome-text { font-size: 16px; color: #333; margin: 20px 0; line-height: 1.6; }
                    .credentials { background: white; border-left: 4px solid #667eea; padding: 20px; margin: 20px 0; border-radius: 5px; font-family: 'Courier New', monospace; }
                    .label { color: #667eea; font-weight: bold; margin-top: 10px; }
                    .value { font-size: 14px; color: #333; margin: 5px 0; }
                    .warning { background: #fff3cd; border: 1px solid #ffc107; padding: 15px; border-radius: 5px; font-size: 14px; color: #856404; margin: 20px 0; }
                    .button { background: #667eea; color: white; padding: 12px 30px; border-radius: 5px; text-decoration: none; display: inline-block; margin: 20px 0; }
                    .footer { text-align: center; font-size: 12px; color: #999; margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1 style="margin: 0;">🎉 Chào mừng!</h1>
                        <p style="margin: 10px 0 0 0; font-size: 14px;">${storeName}</p>
                    </div>
                    <div class="content">
                        <p class="welcome-text">
                            Xin chào <strong>${name}</strong>,
                        </p>
                        <p class="welcome-text">
                            Tài khoản của bạn đã được tạo thành công tại <strong>${storeName}</strong>.
                            <br><br>
                            Bạn được gán vai trò: <strong>${role === 'admin' ? '👨‍💼 Quản trị viên' : '👨‍💻 Nhân viên bán hàng'}</strong>
                        </p>

                        <div class="credentials">
                            <div class="label">📧 Email (Tên đăng nhập):</div>
                            <div class="value">${email}</div>
                            
                            <div class="label">🔐 Mật khẩu tạm thời:</div>
                            <div class="value">${tempPassword}</div>
                        </div>

                        <div class="warning">
                            ⚠️ <strong>QUAN TRỌNG:</strong> Mật khẩu này chỉ sử dụng một lần. 
                            Sau khi đăng nhập, vui lòng đổi mật khẩu thành mật khẩu riêng của bạn.
                        </div>

                        <p class="welcome-text">
                            <strong>Các bước tiếp theo:</strong>
                        </p>
                        <p style="margin-left: 20px; color: #555;">
                            1️⃣ Vào hệ thống quản lý<br>
                            2️⃣ Đăng nhập bằng email và mật khẩu trên<br>
                            3️⃣ Đổi mật khẩu thành mật khẩu bảo mật hơn<br>
                            4️⃣ Bắt đầu làm việc
                        </p>

                        <p class="welcome-text" style="margin-top: 30px; font-size: 14px; color: #666;">
                            Nếu bạn có bất kỳ vấn đề nào, vui lòng liên hệ với quản trị viên hệ thống.
                        </p>
                    </div>
                    <div class="footer">
                        <p>${storeName} © 2024 | Hệ thống quản lý cửa hàng</p>
                    </div>
                </div>
            </body>
            </html>
        `;

        const mailOptions = {
            from: process.env.EMAIL_FROM || process.env.SMTP_USER,
            to: email,
            subject: `[${storeName}] Tài khoản nhân viên của bạn đã được tạo`,
            html: htmlContent,
            text: `Chào ${name},\n\nTài khoản của bạn đã được tạo.\n\nEmail: ${email}\nMật khẩu tạm thời: ${tempPassword}\n\nVui lòng đổi mật khẩu sau khi đăng nhập lần đầu.`
        };

        await transporter.sendMail(mailOptions);
        console.log(`✅ Email sent to ${email}`);
        return true;
    } catch (error) {
        console.error('❌ Email sending error:', error);
        throw error;
    }
};

/**
 * Gửi email thông báo password được reset
 */
exports.sendPasswordResetEmail = async (email, name, newPassword) => {
    try {
        const storeName = process.env.STORE_NAME || 'Smart Convenience Store';
        
        const htmlContent = `
            <div style="font-family: Arial; max-width: 500px; margin: 0 auto;">
                <h2 style="color: #667eea;">🔐 Mật khẩu được đặt lại</h2>
                <p>Xin chào ${name},</p>
                <p>Mật khẩu của bạn tại ${storeName} đã được đặt lại.</p>
                
                <div style="background: #f0f0f0; padding: 15px; border-radius: 5px; margin: 20px 0;">
                    <p><strong>Mật khẩu mới:</strong> ${newPassword}</p>
                </div>

                <p style="color: #ff6b6b; font-weight: bold;">⚠️ Vui lòng đổi mật khẩu này ngay sau khi đăng nhập!</p>
                
                <p style="color: #999; font-size: 12px; margin-top: 30px;">
                    ${storeName} © 2024
                </p>
            </div>
        `;

        const mailOptions = {
            from: process.env.EMAIL_FROM || process.env.SMTP_USER,
            to: email,
            subject: `[${storeName}] Mật khẩu của bạn đã được đặt lại`,
            html: htmlContent,
            text: `Mật khẩu mới: ${newPassword}`
        };

        await transporter.sendMail(mailOptions);
        console.log(`✅ Password reset email sent to ${email}`);
        return true;
    } catch (error) {
        console.error('❌ Email sending error:', error);
        throw error;
    }
};

// Test email connection
exports.testEmailConnection = async () => {
    try {
        await transporter.verify();
        console.log('✅ Email service ready');
        return true;
    } catch (error) {
        console.error('❌ Email service error:', error);
        return false;
    }
};
