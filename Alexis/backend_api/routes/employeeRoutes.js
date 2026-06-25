const express = require('express');
const router = express.Router();
const employeeController = require('../controllers/employeeController');

// GET /api/employees
router.get('/', employeeController.getAllEmployees);

// POST /api/employees
router.post('/', employeeController.createEmployee);

// PUT /api/employees/:id
router.put('/:id', employeeController.updateEmployee);

// PUT /api/employees/:id/reset-password
router.put('/:id/reset-password', employeeController.resetPassword);

// DELETE /api/employees/:id
router.delete('/:id', employeeController.deleteEmployee);

module.exports = router;
