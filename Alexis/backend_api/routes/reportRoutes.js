const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');

// GET /api/reports/summary — Tổng hợp nhanh cho dashboard
router.get('/summary', reportController.getSummary);

// GET /api/reports/daily?date=YYYY-MM-DD
router.get('/daily', reportController.getDailyReport);

// GET /api/reports/monthly?year=YYYY&month=MM
router.get('/monthly', reportController.getMonthlyReport);

// GET /api/reports/top-products?limit=5&days=30
router.get('/top-products', reportController.getTopProducts);

// GET /api/reports/revenue-chart?days=7
router.get('/revenue-chart', reportController.getRevenueChart);

module.exports = router;
