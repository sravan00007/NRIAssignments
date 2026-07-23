const express = require('express');
const router = express.Router();
const {
  registerStudent,
  getAllStudents,
  getStudentById,
  updateStudent,
  deleteStudent
} = require('../controllers/student.controller');

const {
  validateCreateStudent,
  validateUpdateStudent
} = require('../middleware/studentValidation');

/**
 * @route   POST /api/students
 * @desc    Register a new student with input validation
 */
router.post('/', validateCreateStudent, registerStudent);

/**
 * @route   GET /api/students
 * @desc    Get all students (with filtering/search/pagination)
 */
router.get('/', getAllStudents);

/**
 * @route   GET /api/students/:id
 * @desc    Get single student by ID or Student ID
 */
router.get('/:id', getStudentById);

/**
 * @route   PUT /api/students/:id
 * @desc    Update student record with input validation
 */
router.put('/:id', validateUpdateStudent, updateStudent);

/**
 * @route   DELETE /api/students/:id
 * @desc    Delete student record by ID
 */
router.delete('/:id', deleteStudent);

module.exports = router;
