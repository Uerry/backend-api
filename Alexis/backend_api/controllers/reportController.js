const { db } = require('../config/firebase');

// Helper: lấy tất cả orders trong khoảng thời gian
async function getOrdersInRange(startISO, endISO) {
    const snapshot = await db.collection('orders')
        .where('createdAt', '>=', startISO)
        .where('createdAt', '<=', endISO)
        .get();
    const orders = [];
    snapshot.forEach(doc => orders.push({ id: doc.id, ...doc.data() }));
    return orders;
}

// GET /api/reports/daily?date=YYYY-MM-DD
exports.getDailyReport = async (req, res) => {
    try {
        if (!db) return res.status(500).json({ error: 'Chưa cấu hình Firebase DB' });

        const date = req.query.date || new Date().toISOString().split('T')[0];
        const start = new Date(date); start.setHours(0, 0, 0, 0);
        const end = new Date(date); end.setHours(23, 59, 59, 999);

        const orders = await getOrdersInRange(start.toISOString(), end.toISOString());

        const revenue = orders.reduce((sum, o) => sum + (o.total || 0), 0);
        const profit = orders.reduce((sum, o) => sum + (o.profit || 0), 0);
        const totalOrders = orders.length;

        // Top sản phẩm trong ngày
        const productSales = {};
        orders.forEach(o => {
            (o.items || []).forEach(item => {
                const key = item.productId;
                if (!productSales[key]) {
                    productSales[key] = { productId: key, productName: item.productName, quantity: 0, revenue: 0 };
                }
                productSales[key].quantity += item.quantity || 0;
                productSales[key].revenue += item.subtotal || 0;
            });
        });

        const topProducts = Object.values(productSales)
            .sort((a, b) => b.quantity - a.quantity)
            .slice(0, 5);

        res.json({ date, revenue, profit, totalOrders, topProducts, orders });
    } catch (error) {
        console.error('getDailyReport error:', error);
        res.status(500).json({ error: error.message });
    }
};

// GET /api/reports/monthly?year=YYYY&month=MM
exports.getMonthlyReport = async (req, res) => {
    try {
        if (!db) return res.status(500).json({ error: 'Chưa cấu hình Firebase DB' });

        const now = new Date();
        const year = parseInt(req.query.year) || now.getFullYear();
        const month = parseInt(req.query.month) || (now.getMonth() + 1);

        const start = new Date(year, month - 1, 1, 0, 0, 0, 0);
        const end = new Date(year, month, 0, 23, 59, 59, 999); // ngày cuối tháng

        const orders = await getOrdersInRange(start.toISOString(), end.toISOString());

        const revenue = orders.reduce((sum, o) => sum + (o.total || 0), 0);
        const profit = orders.reduce((sum, o) => sum + (o.profit || 0), 0);
        const totalOrders = orders.length;

        // Phân tích doanh thu theo từng ngày trong tháng
        const dailyMap = {};
        orders.forEach(o => {
            const day = o.createdAt ? o.createdAt.split('T')[0] : '';
            if (day) {
                if (!dailyMap[day]) dailyMap[day] = { date: day, revenue: 0, orders: 0 };
                dailyMap[day].revenue += o.total || 0;
                dailyMap[day].orders += 1;
            }
        });
        const dailyBreakdown = Object.values(dailyMap).sort((a, b) => a.date.localeCompare(b.date));

        // Top sản phẩm trong tháng
        const productSales = {};
        orders.forEach(o => {
            (o.items || []).forEach(item => {
                const key = item.productId;
                if (!productSales[key]) {
                    productSales[key] = { productId: key, productName: item.productName, quantity: 0, revenue: 0 };
                }
                productSales[key].quantity += item.quantity || 0;
                productSales[key].revenue += item.subtotal || 0;
            });
        });

        const topProducts = Object.values(productSales)
            .sort((a, b) => b.quantity - a.quantity)
            .slice(0, 10);

        res.json({ year, month, revenue, profit, totalOrders, dailyBreakdown, topProducts });
    } catch (error) {
        console.error('getMonthlyReport error:', error);
        res.status(500).json({ error: error.message });
    }
};

// GET /api/reports/top-products?limit=5&days=30
exports.getTopProducts = async (req, res) => {
    try {
        if (!db) return res.status(500).json({ error: 'Chưa cấu hình Firebase DB' });

        const limit = parseInt(req.query.limit) || 5;
        const days = parseInt(req.query.days) || 30;

        const start = new Date();
        start.setDate(start.getDate() - days);
        start.setHours(0, 0, 0, 0);
        const end = new Date();
        end.setHours(23, 59, 59, 999);

        const orders = await getOrdersInRange(start.toISOString(), end.toISOString());

        const productSales = {};
        orders.forEach(o => {
            (o.items || []).forEach(item => {
                const key = item.productId;
                if (!productSales[key]) {
                    productSales[key] = {
                        productId: key,
                        productName: item.productName,
                        totalQuantity: 0,
                        totalRevenue: 0
                    };
                }
                productSales[key].totalQuantity += item.quantity || 0;
                productSales[key].totalRevenue += item.subtotal || 0;
            });
        });

        const topProducts = Object.values(productSales)
            .sort((a, b) => b.totalQuantity - a.totalQuantity)
            .slice(0, limit);

        res.json({ days, topProducts });
    } catch (error) {
        console.error('getTopProducts error:', error);
        res.status(500).json({ error: error.message });
    }
};

// GET /api/reports/revenue-chart?days=7
exports.getRevenueChart = async (req, res) => {
    try {
        if (!db) return res.status(500).json({ error: 'Chưa cấu hình Firebase DB' });

        const days = parseInt(req.query.days) || 7;
        const chartData = [];

        for (let i = days - 1; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            const dateStr = d.toISOString().split('T')[0];

            const start = new Date(dateStr); start.setHours(0, 0, 0, 0);
            const end = new Date(dateStr); end.setHours(23, 59, 59, 999);

            const orders = await getOrdersInRange(start.toISOString(), end.toISOString());
            const revenue = orders.reduce((sum, o) => sum + (o.total || 0), 0);
            const profit = orders.reduce((sum, o) => sum + (o.profit || 0), 0);

            // Label ngắn cho biểu đồ
            const label = `${d.getDate()}/${d.getMonth() + 1}`;
            chartData.push({ date: dateStr, label, revenue, profit, orders: orders.length });
        }

        res.json({ days, chartData });
    } catch (error) {
        console.error('getRevenueChart error:', error);
        res.status(500).json({ error: error.message });
    }
};

// GET /api/reports/summary — tổng hợp nhanh cho dashboard
exports.getSummary = async (req, res) => {
    try {
        if (!db) return res.status(500).json({ error: 'Chưa cấu hình Firebase DB' });

        const todayStr = new Date().toISOString().split('T')[0];
        const todayStart = new Date(todayStr); todayStart.setHours(0, 0, 0, 0);
        const todayEnd = new Date(todayStr); todayEnd.setHours(23, 59, 59, 999);

        // Tháng hiện tại
        const now = new Date();
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
        const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

        const [todayOrders, monthOrders] = await Promise.all([
            getOrdersInRange(todayStart.toISOString(), todayEnd.toISOString()),
            getOrdersInRange(monthStart.toISOString(), monthEnd.toISOString()),
        ]);

        const todayRevenue = todayOrders.reduce((s, o) => s + (o.total || 0), 0);
        const monthRevenue = monthOrders.reduce((s, o) => s + (o.total || 0), 0);
        const todayProfit = todayOrders.reduce((s, o) => s + (o.profit || 0), 0);
        const monthProfit = monthOrders.reduce((s, o) => s + (o.profit || 0), 0);

        res.json({
            today: { revenue: todayRevenue, profit: todayProfit, orders: todayOrders.length },
            month: { revenue: monthRevenue, profit: monthProfit, orders: monthOrders.length },
        });
    } catch (error) {
        console.error('getSummary error:', error);
        res.status(500).json({ error: error.message });
    }
};
