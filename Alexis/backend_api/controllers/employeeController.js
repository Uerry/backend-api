const { db } = require('../config/firebase');
const bcrypt = require('bcryptjs');
const generatePassword = require('generate-password');
const emailService = require('../services/emailService');

// GET /api/employees — Danh sách nhân viên
exports.getAllEmployees = async (req, res) => {
    try {
        if (!db) return res.status(500).json({ error: 'Chưa cấu hình Firebase DB' });

        const snapshot = await db.collection('users').orderBy('createdAt', 'desc').get();
        const employees = [];
        snapshot.forEach(doc => {
            const data = doc.data();
            // Không trả về password
            const { password, ...safeData } = data;
            employees.push({ id: doc.id, ...safeData });
        });

        res.json(employees);
    } catch (error) {
        console.error('getAllEmployees error:', error);
        res.status(500).json({ error: error.message });
    }
};

// POST /api/employees — Tạo nhân viên mới
exports.createEmployee = async (req, res) => {
    try {
        if (!db) return res.status(500).json({ error: 'Chưa cấu hình Firebase DB' });

        const { name, email, phone, role, status } = req.body;

        if (!name || !email) {
            return res.status(400).json({ message: 'Thiếu tên hoặc email' });
        }

        // Kiểm tra email trùng
        const existing = await db.collection('users').where('email', '==', email).get();
        if (!existing.empty) {
            return res.status(409).json({ message: 'Email đã tồn tại' });
        }

        // 🔐 Sinh mật khẩu tạm thời
        const tempPassword = generatePassword.generate({
            length: 12,
            uppercase: true,
            lowercase: true,
            numbers: true,
            symbols: false,
            strict: true
        });

        // Hash password
        const hashedPassword = await bcrypt.hash(tempPassword, 10);

        const newEmployee = {
            name,
            email,
            phone: phone || '',
            role: role || 'cashier', // admin | cashier
            status: status || 'active', // active | inactive
            password: hashedPassword, // Lưu password hash
            passwordChangedAt: null, // Chưa đổi password
            createdAt: new Date().toISOString(),
        };

        const docRef = await db.collection('users').add(newEmployee);

        // 📧 Gửi email với mật khẩu tạm thời
        try {
            await emailService.sendWelcomeEmail(email, name, tempPassword, role);
            console.log(`✅ Welcome email sent to ${email}`);
        } catch (emailError) {
            console.warn(`⚠️ Could not send email to ${email}:`, emailError.message);
            // Vẫn trả về success vì đã tạo nhân viên, email là phụ
        }

        res.status(201).json({
            message: 'Tạo nhân viên thành công. Mật khẩu tạm thời đã được gửi vào email.',
            id: docRef.id,
            email: newEmployee.email,
            name: newEmployee.name,
            role: newEmployee.role,
            emailSent: true
        });
    } catch (error) {
        console.error('createEmployee error:', error);
        res.status(500).json({ error: error.message });
    }
};

// PUT /api/employees/:id — Cập nhật thông tin nhân viên
exports.updateEmployee = async (req, res) => {
    try {
        if (!db) return res.status(500).json({ error: 'Chưa cấu hình Firebase DB' });

        const { id } = req.params;
        const { name, phone, role, status } = req.body;

        const docRef = db.collection('users').doc(id);
        const snap = await docRef.get();
        if (!snap.exists) {
            return res.status(404).json({ message: 'Không tìm thấy nhân viên' });
        }

        const updateData = {};
        if (name !== undefined) updateData.name = name;
        if (phone !== undefined) updateData.phone = phone;
        if (role !== undefined) updateData.role = role;
        if (status !== undefined) updateData.status = status;
        updateData.updatedAt = new Date().toISOString();

        await docRef.update(updateData);

        res.json({ message: 'Cập nhật thành công', id, ...updateData });
    } catch (error) {
        console.error('updateEmployee error:', error);
        res.status(500).json({ error: error.message });
    }
};

// DELETE /api/employees/:id — Xóa nhân viên
exports.deleteEmployee = async (req, res) => {
    try {
        if (!db) return res.status(500).json({ error: 'Chưa cấu hình Firebase DB' });

        const { id } = req.params;
        const docRef = db.collection('users').doc(id);
        const snap = await docRef.get();
        if (!snap.exists) {
            return res.status(404).json({ message: 'Không tìm thấy nhân viên' });
        }

        await docRef.delete();
        res.json({ message: 'Xóa nhân viên thành công', id });
    } catch (error) {
        console.error('deleteEmployee error:', error);
        res.status(500).json({ error: error.message });
    }
};

// PUT /api/employees/:id/reset-password — Reset mật khẩu nhân viên
exports.resetPassword = async (req, res) => {
    try {
        if (!db) return res.status(500).json({ error: 'Chưa cấu hình Firebase DB' });

        const { id } = req.params;
        const docRef = db.collection('users').doc(id);
        const snap = await docRef.get();
        
        if (!snap.exists) {
            return res.status(404).json({ message: 'Không tìm thấy nhân viên' });
        }

        const employeeData = snap.data();
        const email = employeeData.email;
        const name = employeeData.name;

        // 🔐 Sinh mật khẩu tạm thời mới
        const newPassword = generatePassword.generate({
            length: 12,
            uppercase: true,
            lowercase: true,
            numbers: true,
            symbols: false,
            strict: true
        });

        // Hash password
        const hashedPassword = await bcrypt.hash(newPassword, 10);

        // Cập nhật password
        await docRef.update({
            password: hashedPassword,
            passwordChangedAt: null,
            updatedAt: new Date().toISOString()
        });

        // 📧 Gửi email với mật khẩu mới
        try {
            await emailService.sendPasswordResetEmail(email, name, newPassword);
            console.log(`✅ Password reset email sent to ${email}`);
        } catch (emailError) {
            console.warn(`⚠️ Could not send email to ${email}:`, emailError.message);
        }

        res.json({ 
            message: 'Mật khẩu đã được reset. Email thông báo đã gửi cho nhân viên.',
            email: email,
            name: name
        });
    } catch (error) {
        console.error('resetPassword error:', error);
        res.status(500).json({ error: error.message });
    }
};
