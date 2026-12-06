const { body, param, query } = require('express-validator');

const createEmployeeValidation = [
  body('first_name').trim().notEmpty().withMessage('First name is required').isLength({ max: 50 }),
  body('last_name').trim().notEmpty().withMessage('Last name is required').isLength({ max: 50 }),
  body('email').trim().notEmpty().withMessage('Email is required').isEmail().withMessage('Valid email required').normalizeEmail(),
  body('position').trim().notEmpty().withMessage('Position is required').isLength({ max: 100 }),
  body('salary').notEmpty().withMessage('Salary is required').isFloat({ min: 0 }).withMessage('Salary must be a positive number'),
  body('date_of_joining').notEmpty().withMessage('Date of joining is required').isISO8601().withMessage('Valid date required').toDate(),
  body('department').trim().notEmpty().withMessage('Department is required').isLength({ max: 100 }),
];

const updateEmployeeValidation = [
  param('eid').notEmpty().withMessage('Employee ID is required').isMongoId().withMessage('Invalid employee ID format'),
  body('first_name').optional().trim().notEmpty().isLength({ max: 50 }),
  body('last_name').optional().trim().notEmpty().isLength({ max: 50 }),
  body('email').optional().trim().isEmail().withMessage('Valid email required').normalizeEmail(),
  body('position').optional().trim().notEmpty().isLength({ max: 100 }),
  body('salary').optional().isFloat({ min: 0 }).withMessage('Salary must be a positive number'),
  body('date_of_joining').optional().isISO8601().withMessage('Valid date required').toDate(),
  body('department').optional().trim().notEmpty().isLength({ max: 100 }),
];

const employeeIdParamValidation = [
  param('eid').notEmpty().withMessage('Employee ID is required').isMongoId().withMessage('Invalid employee ID format'),
];

const employeeIdQueryValidation = [
  query('eid').notEmpty().withMessage('Employee ID (eid) query parameter is required').isMongoId().withMessage('Invalid employee ID format'),
];

const searchValidation = [
  query('department')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Department search term too long'),
  query('position')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Position search term too long'),
  query().custom((value, { req }) => {
    if (!req.query.department && !req.query.position) {
      throw new Error('Provide at least one of: department or position');
    }
    return true;
  }),
];

module.exports = {
  createEmployeeValidation,
  updateEmployeeValidation,
  employeeIdParamValidation,
  employeeIdQueryValidation,
  searchValidation,
};
