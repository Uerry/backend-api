const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');

router.get('/', orderController.getAllOrders);
router.post('/', orderController.createOrder);
router.get('/daily', orderController.getOrdersByDate); // Support /api/orders/daily?date=YYYY-MM-DD

// Also support query parameter on main endpoint for API flexibility
router.get('/search', orderController.getOrdersByDate);

module.exports = router;
