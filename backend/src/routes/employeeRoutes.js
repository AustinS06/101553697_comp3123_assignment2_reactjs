const express = require('express');
const {
  getAllEmployees,
  searchEmployees,
  createEmployee,
  getEmployeeById,
  updateEmployee,
  deleteEmployee,
} = require('../controllers/employeeController');
const { authenticate } = require('../middleware/auth');
const upload = require('../middleware/upload');
const {
  createEmployeeValidation,
  updateEmployeeValidation,
  employeeIdParamValidation,
  employeeIdQueryValidation,
  searchValidation,
} = require('../validators/employeeValidators');
const validate = require('../middleware/validate');

const router = express.Router();

router.use(authenticate);

// List
router.get('/employees', getAllEmployees);

// Search MUST be before /employees/:eid
router.get('/employees/search', searchValidation, validate, searchEmployees);

// Create (multipart)
router.post(
  '/employees',
  upload.single('profile_picture'),
  createEmployeeValidation,
  validate,
  createEmployee
);

// Get one
router.get('/employees/:eid', employeeIdParamValidation, validate, getEmployeeById);

// Update (multipart)
router.put(
  '/employees/:eid',
  upload.single('profile_picture'),
  updateEmployeeValidation,
  validate,
  updateEmployee
);

// Delete
router.delete('/employees', employeeIdQueryValidation, validate, deleteEmployee);

module.exports = router;
