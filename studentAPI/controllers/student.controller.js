const mongoose = require('mongoose');
const Student = require('../models/student.model');
const ApiError = require('../utils/apiError');
const { successResponse } = require('../utils/apiResponse');

// In-Memory Storage Fallback (used when MongoDB is not connected)
const inMemoryStudents = new Map();
let inMemoryCounter = 1000;

/**
 * Helper to check if Mongoose connection is ready.
 */
const isDbConnected = () => mongoose.connection.readyState === 1;

/**
 * Register a new student.
 * @route POST /api/students
 */
const registerStudent = async (req, res, next) => {
  try {
    const { firstName, lastName, email, age, course, phoneNumber, gender } = req.body;

    if (isDbConnected()) {
      // Check duplicate email in DB
      const existingStudent = await Student.findOne({ email: email.toLowerCase() });
      if (existingStudent) {
        return next(ApiError.conflict(`A student with email '${email}' is already registered`));
      }

      const newStudent = await Student.create({
        firstName,
        lastName,
        email: email.toLowerCase(),
        age,
        course,
        phoneNumber,
        gender: gender || 'Other'
      });

      return successResponse(res, 'Student registered successfully', newStudent, 201);
    } else {
      // In-Memory Fallback
      for (const student of inMemoryStudents.values()) {
        if (student.email.toLowerCase() === email.toLowerCase()) {
          return next(ApiError.conflict(`A student with email '${email}' is already registered`));
        }
      }

      inMemoryCounter++;
      const id = `mem_${inMemoryCounter}`;
      const studentId = `STU${inMemoryCounter}`;
      const newStudent = {
        id,
        studentId,
        firstName,
        lastName,
        email: email.toLowerCase(),
        age: Number(age),
        course,
        phoneNumber,
        gender: gender || 'Other',
        status: 'Active',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      inMemoryStudents.set(id, newStudent);
      return successResponse(res, 'Student registered successfully', newStudent, 201);
    }
  } catch (error) {
    next(error);
  }
};

/**
 * Get all registered students with filtering and pagination.
 * @route GET /api/students
 */
const getAllStudents = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, course, status, search } = req.query;

    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 10;
    const skip = (pageNum - 1) * limitNum;

    if (isDbConnected()) {
      const filter = {};

      if (course) {
        filter.course = { $regex: course, $options: 'i' };
      }
      if (status) {
        filter.status = status;
      }
      if (search) {
        filter.$or = [
          { firstName: { $regex: search, $options: 'i' } },
          { lastName: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } },
          { studentId: { $regex: search, $options: 'i' } }
        ];
      }

      const totalStudents = await Student.countDocuments(filter);
      const students = await Student.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum);

      const responseData = {
        students,
        pagination: {
          total: totalStudents,
          page: pageNum,
          limit: limitNum,
          totalPages: Math.ceil(totalStudents / limitNum) || 1
        }
      };

      return successResponse(res, 'Students retrieved successfully', responseData, 200);
    } else {
      // In-Memory Fallback
      let list = Array.from(inMemoryStudents.values());

      if (course) {
        list = list.filter((s) => s.course.toLowerCase().includes(course.toLowerCase()));
      }
      if (status) {
        list = list.filter((s) => s.status.toLowerCase() === status.toLowerCase());
      }
      if (search) {
        const q = search.toLowerCase();
        list = list.filter(
          (s) =>
            s.firstName.toLowerCase().includes(q) ||
            s.lastName.toLowerCase().includes(q) ||
            s.email.toLowerCase().includes(q) ||
            s.studentId.toLowerCase().includes(q)
        );
      }

      const totalStudents = list.length;
      const paginatedList = list.slice(skip, skip + limitNum);

      const responseData = {
        students: paginatedList,
        pagination: {
          total: totalStudents,
          page: pageNum,
          limit: limitNum,
          totalPages: Math.ceil(totalStudents / limitNum) || 1
        }
      };

      return successResponse(res, 'Students retrieved successfully', responseData, 200);
    }
  } catch (error) {
    next(error);
  }
};

/**
 * Get single student by ID or studentId.
 * @route GET /api/students/:id
 */
const getStudentById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (isDbConnected()) {
      let student = null;
      if (mongoose.Types.ObjectId.isValid(id)) {
        student = await Student.findById(id);
      }
      if (!student) {
        student = await Student.findOne({ studentId: id });
      }

      if (!student) {
        return next(ApiError.notFound(`Student not found with identifier '${id}'`));
      }

      return successResponse(res, 'Student details retrieved successfully', student, 200);
    } else {
      let student = inMemoryStudents.get(id);
      if (!student) {
        for (const item of inMemoryStudents.values()) {
          if (item.studentId === id) {
            student = item;
            break;
          }
        }
      }

      if (!student) {
        return next(ApiError.notFound(`Student not found with identifier '${id}'`));
      }

      return successResponse(res, 'Student details retrieved successfully', student, 200);
    }
  } catch (error) {
    next(error);
  }
};

/**
 * Update existing student information.
 * @route PUT /api/students/:id
 */
const updateStudent = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    if (isDbConnected()) {
      // Find existing student
      let student = null;
      if (mongoose.Types.ObjectId.isValid(id)) {
        student = await Student.findById(id);
      }
      if (!student) {
        student = await Student.findOne({ studentId: id });
      }

      if (!student) {
        return next(ApiError.notFound(`Cannot update - Student not found with ID '${id}'`));
      }

      // Check email uniqueness if email is being updated
      if (updateData.email && updateData.email.toLowerCase() !== student.email) {
        const emailExists = await Student.findOne({ email: updateData.email.toLowerCase() });
        if (emailExists) {
          return next(ApiError.conflict(`Email '${updateData.email}' is already in use by another student`));
        }
      }

      Object.assign(student, updateData);
      await student.save();

      return successResponse(res, 'Student updated successfully', student, 200);
    } else {
      let student = inMemoryStudents.get(id);
      if (!student) {
        for (const item of inMemoryStudents.values()) {
          if (item.studentId === id) {
            student = item;
            break;
          }
        }
      }

      if (!student) {
        return next(ApiError.notFound(`Cannot update - Student not found with ID '${id}'`));
      }

      if (updateData.email && updateData.email.toLowerCase() !== student.email) {
        for (const item of inMemoryStudents.values()) {
          if (item.id !== student.id && item.email.toLowerCase() === updateData.email.toLowerCase()) {
            return next(ApiError.conflict(`Email '${updateData.email}' is already in use by another student`));
          }
        }
      }

      const updatedStudent = {
        ...student,
        ...updateData,
        updatedAt: new Date().toISOString()
      };

      inMemoryStudents.set(student.id, updatedStudent);

      return successResponse(res, 'Student updated successfully', updatedStudent, 200);
    }
  } catch (error) {
    next(error);
  }
};

/**
 * Delete a student record.
 * @route DELETE /api/students/:id
 */
const deleteStudent = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (isDbConnected()) {
      let student = null;
      if (mongoose.Types.ObjectId.isValid(id)) {
        student = await Student.findByIdAndDelete(id);
      }
      if (!student) {
        student = await Student.findOneAndDelete({ studentId: id });
      }

      if (!student) {
        return next(ApiError.notFound(`Cannot delete - Student not found with ID '${id}'`));
      }

      return successResponse(res, 'Student record deleted successfully', { deletedId: id }, 200);
    } else {
      let keyToDelete = null;
      if (inMemoryStudents.has(id)) {
        keyToDelete = id;
      } else {
        for (const [k, v] of inMemoryStudents.entries()) {
          if (v.studentId === id) {
            keyToDelete = k;
            break;
          }
        }
      }

      if (!keyToDelete) {
        return next(ApiError.notFound(`Cannot delete - Student not found with ID '${id}'`));
      }

      inMemoryStudents.delete(keyToDelete);
      return successResponse(res, 'Student record deleted successfully', { deletedId: id }, 200);
    }
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerStudent,
  getAllStudents,
  getStudentById,
  updateStudent,
  deleteStudent
};
