const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Basic Route
app.get('/', (req, res) => {
    res.json({ message: 'Smart Convenience Store API is running!', version: '2.0' });
});

// Import routes
const productRoutes = require('./routes/productRoutes');
const orderRoutes = require('./routes/orderRoutes');
const chatbotRoutes = require('./routes/chatbotRoutes');
const reportRoutes = require('./routes/reportRoutes');
const employeeRoutes = require('./routes/employeeRoutes');

// Mount routes
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/chatbot', chatbotRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/employees', employeeRoutes);

// 404 handler
app.use((req, res) => {
    res.status(404).json({ error: `Route ${req.method} ${req.path} không tồn tại` });
});

// Global error handler
app.use((err, req, res, next) => {
    console.error('Unhandled error:', err);
    res.status(500).json({ error: 'Internal Server Error' });
});

const server = app.listen(PORT, () => {
    console.log(`🚀 Server is running on port ${PORT}`);
    console.log(`📊 Reports: http://localhost:${PORT}/api/reports/summary`);
    console.log(`👥 Employees: http://localhost:${PORT}/api/employees`);
    console.log(`🤖 Chatbot AI: http://localhost:${PORT}/api/chatbot`);
    console.log('✅ Server đang chạy — nhấn Ctrl+C để tắt');
});

server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
        console.error(`\n❌ Lỗi: Port ${PORT} đang bị chiếm bởi process khác!`);
        console.error(`   Chạy lệnh để giải phóng: netstat -ano | findstr :${PORT}`);
        console.error(`   Sau đó kill process: taskkill /PID <số PID> /F\n`);
    } else {
        console.error('❌ Server error:', err.message);
    }
    process.exit(1);
});

// Giữ process sống — xử lý tắt server gracefully
process.on('SIGINT', () => {
    console.log('\n👋 Đang tắt server...');
    server.close(() => {
        console.log('✅ Server đã tắt an toàn.');
        process.exit(0);
    });
});
