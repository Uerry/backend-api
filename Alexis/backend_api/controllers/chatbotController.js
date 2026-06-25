const { db } = require('../config/firebase');
const aiEngine = require('../services/aiEngine');

exports.askChatbot = async (req, res) => {
    try {
        const { message } = req.body;
        const userMode = req.body.userMode || req.body.chatMode || 'customer';
        if (!message || !message.trim()) {
            return res.status(400).json({ error: 'Câu hỏi không được để trống' });
        }

        // Dùng AI Engine tự sinh — không cần API key
        const { reply, intent } = await aiEngine.processQuery({ message, userMode });

        // Lưu lịch sử chat
        if (db) {
            db.collection('chat_history').add({
                message,
                response: reply,
                intent,
                userMode,
                createdAt: new Date().toISOString(),
            }).catch(() => {}); // non-blocking
        }

        res.status(200).json({ reply, intent });
    } catch (error) {
        console.error('Chatbot error:', error);
        res.status(500).json({ error: 'Lỗi xử lý câu hỏi: ' + error.message });
    }
};

exports.getSuggestions = async (req, res) => {
    try {
        const { userMode = 'customer' } = req.query;
        const suggestions = userMode === 'staff'
            ? ['📊 Doanh thu hôm nay', '⚠️ Hàng sắp hết', '📦 Tổng tồn kho', '🔝 Top bán chạy', '📋 Đơn hàng hôm nay', '🚦 Cảnh báo hệ thống']
            : ['📋 Danh sách sản phẩm', '💰 Gợi ý sản phẩm', '🥤 Đồ uống có gì', '🍜 Đồ ăn nhanh', '🎉 Khuyến mãi hôm nay'];
        res.json({ suggestions });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
