const { db } = require('../config/firebase');

// Tạo đơn hàng mới (POS) — nhận schema từ Flutter
exports.createOrder = async (req, res) => {
    try {
        if (!db) return res.status(500).json({ error: 'Chưa cấu hình Firebase DB' });

        const { items, total, paymentMethod, staffId, orderNumber } = req.body;

        if (!items || items.length === 0) {
            return res.status(400).json({ message: 'Giỏ hàng trống' });
        }

        const batch = db.batch();

        // 1. Tạo document đơn hàng
        const orderRef = db.collection('orders').doc();
        batch.set(orderRef, {
            orderNumber: orderNumber || `ORD-${Date.now()}`,
            items: items, // [{ productId, productName, quantity, price, subtotal }]
            total: total || 0,
            paymentMethod: paymentMethod || 'cash',
            staffId: staffId || null,
            status: 'completed',
            createdAt: new Date().toISOString(),
        });

        // 2. Tính lợi nhuận & trừ tồn kho
        let profit = 0;
        for (let item of items) {
            const productId = item.productId;
            const quantity = item.quantity || 0;
            const price = item.price || 0;

            if (productId) {
                const productRef = db.collection('products').doc(productId);
                const productSnap = await productRef.get();
                if (productSnap.exists) {
                    const productData = productSnap.data();
                    const currentQty = productData.quantity || 0;
                    const costPrice = productData.cost_price || 0;
                    const newQty = Math.max(0, currentQty - quantity);

                    batch.update(productRef, { quantity: newQty });

                    // Tính lợi nhuận cho từng item
                    profit += (price - costPrice) * quantity;
                }
            }
        }

        // Cập nhật trường profit vào order
        batch.update(orderRef, { profit: profit });

        await batch.commit();

        res.status(201).json({
            message: 'Tạo đơn hàng thành công',
            orderId: orderRef.id,
            profit: profit,
        });

    } catch (error) {
        console.error('createOrder error:', error);
        res.status(500).json({ error: error.message });
    }
};

// Lấy tất cả đơn hàng
exports.getAllOrders = async (req, res) => {
    try {
        if (!db) return res.status(500).json({ error: 'Chưa cấu hình Firebase DB' });

        const snapshot = await db.collection('orders').orderBy('createdAt', 'desc').get();
        const orders = [];
        snapshot.forEach(doc => {
            orders.push({ id: doc.id, ...doc.data() });
        });

        res.status(200).json(orders);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Lấy đơn hàng theo ngày
exports.getOrdersByDate = async (req, res) => {
    try {
        if (!db) return res.status(500).json({ error: 'Chưa cấu hình Firebase DB' });

        const { date } = req.query; // YYYY-MM-DD
        if (!date) return res.status(400).json({ error: 'Thiếu tham số date' });

        const startOfDay = new Date(date);
        startOfDay.setHours(0, 0, 0, 0);

        const endOfDay = new Date(date);
        endOfDay.setHours(23, 59, 59, 999);

        const snapshot = await db.collection('orders')
            .where('createdAt', '>=', startOfDay.toISOString())
            .where('createdAt', '<=', endOfDay.toISOString())
            .get();

        const orders = [];
        snapshot.forEach(doc => orders.push({ id: doc.id, ...doc.data() }));

        res.status(200).json(orders);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
