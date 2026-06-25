const { db } = require('../config/firebase');

const collectionName = 'products'; // lowercase để khớp với Flutter app

// Helper function để kiểm tra Firebase connection
const checkFirebaseConnection = (res) => {
    if (!db) {
        const error = {
            error: 'Firebase chưa được cấu hình',
            details: 'Kiểm tra .env file và Firebase Admin SDK credentials',
            solution: 'Xem hướng dẫn trong server log hoặc file README'
        };
        res.status(503).json(error);
        return false;
    }
    return true;
};

// Lấy danh sách sản phẩm
exports.getAllProducts = async (req, res) => {
    try {
        if (!checkFirebaseConnection(res)) return;
        
        const snapshot = await db.collection(collectionName).get();
        const products = [];
        snapshot.forEach(doc => {
            products.push({ id: doc.id, ...doc.data() });
        });
        
        res.status(200).json(products);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Lấy sản phẩm theo ID
exports.getProductById = async (req, res) => {
    try {
        if (!checkFirebaseConnection(res)) return;

        const docTracker = db.collection(collectionName).doc(req.params.id);
        const doc = await docTracker.get();
        if (!doc.exists) return res.status(404).json({ message: 'Không tìm thấy sản phẩm' });

        res.status(200).json({ id: doc.id, ...doc.data() });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Thêm sản phẩm mới
exports.createProduct = async (req, res) => {
    try {
        if (!checkFirebaseConnection(res)) return;

        const newProduct = req.body;
        const result = await db.collection(collectionName).add(newProduct);
        res.status(201).json({ id: result.id, message: 'Đã thêm sản phẩm thành công', product: newProduct });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Cập nhật sản phẩm
exports.updateProduct = async (req, res) => {
    try {
        if (!checkFirebaseConnection(res)) return;

        const updatedData = req.body;
        await db.collection(collectionName).doc(req.params.id).update(updatedData);
        res.status(200).json({ message: 'Thông tin sản phẩm đã được cập nhật' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Xóa sản phẩm
exports.deleteProduct = async (req, res) => {
    try {
        if (!checkFirebaseConnection(res)) return;

        await db.collection(collectionName).doc(req.params.id).delete();
        res.status(200).json({ message: 'Đã xóa sản phẩm' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
