const path = require('path');
const fs = require('fs');
const Employee = require('../models/Employee');
const logger = require('../utils/logger');

const getPictureUrl = (req, filename) => {
  if (!filename) return null;
  return `/uploads/${filename}`;
};

const getAllEmployees = async (req, res, next) => {
  try {
    const employees = await Employee.find({ user: req.user._id }).sort({ created_at: -1 });
    const data = employees.map((e) => {
      const obj = e.toObject();
      obj.profile_picture = getPictureUrl(req, obj.profile_picture);
      return obj;
    });
    res.status(200).json({
      status: true,
      message: 'Employees retrieved successfully',
      count: data.length,
      data,
    });
  } catch (error) {
    next(error);
  }
};

const searchEmployees = async (req, res, next) => {
  try {
    const { department, position } = req.query;
    const filter = { user: req.user._id };

    // Escape special regex characters to prevent injection
    const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    if (department) {
      filter.department = { $regex: escapeRegex(department), $options: 'i' };
    }
    if (position) {
      filter.position = { $regex: escapeRegex(position), $options: 'i' };
    }

    const employees = await Employee.find(filter).sort({ created_at: -1 });
    const data = employees.map((e) => {
      const obj = e.toObject();
      obj.profile_picture = getPictureUrl(req, obj.profile_picture);
      return obj;
    });

    logger.info(`Search by ${req.user.username}: dept=${department || '-'} pos=${position || '-'} → ${data.length} results`);
    res.status(200).json({
      status: true,
      message: 'Search completed',
      count: data.length,
      data,
    });
  } catch (error) {
    next(error);
  }
};

const createEmployee = async (req, res, next) => {
  try {
    const { first_name, last_name, email, position, salary, date_of_joining, department } = req.body;
    const profile_picture = req.file ? req.file.filename : null;

    const employee = await Employee.create({
      first_name,
      last_name,
      email,
      position,
      salary: Number(salary),
      date_of_joining,
      department,
      profile_picture,
      user: req.user._id,
    });

    const obj = employee.toObject();
    obj.profile_picture = getPictureUrl(req, obj.profile_picture);

    logger.info(`Employee created by ${req.user.username}: ${employee._id}`);
    res.status(201).json({
      status: true,
      message: 'Employee created successfully',
      data: obj,
    });
  } catch (error) {
    if (req.file) {
      fs.unlink(req.file.path, () => {});
    }
    next(error);
  }
};

const getEmployeeById = async (req, res, next) => {
  try {
    const employee = await Employee.findOne({ _id: req.params.eid, user: req.user._id });
    if (!employee) {
      return res.status(404).json({ status: false, message: 'Employee not found' });
    }
    const obj = employee.toObject();
    obj.profile_picture = getPictureUrl(req, obj.profile_picture);
    res.status(200).json({ status: true, message: 'Employee retrieved successfully', data: obj });
  } catch (error) {
    next(error);
  }
};

const updateEmployee = async (req, res, next) => {
  try {
    const allowed = ['first_name', 'last_name', 'email', 'position', 'salary', 'date_of_joining', 'department'];
    const updates = {};
    allowed.forEach((f) => {
      if (req.body[f] !== undefined) updates[f] = f === 'salary' ? Number(req.body[f]) : req.body[f];
    });

    const existing = await Employee.findOne({ _id: req.params.eid, user: req.user._id });
    if (!existing) {
      if (req.file) fs.unlink(req.file.path, () => {});
      return res.status(404).json({ status: false, message: 'Employee not found' });
    }

    if (req.file) {
      // delete old picture
      if (existing.profile_picture) {
        const oldPath = path.join(__dirname, '../../uploads', existing.profile_picture);
        fs.unlink(oldPath, () => {});
      }
      updates.profile_picture = req.file.filename;
    }

    if (Object.keys(updates).length === 0 && !req.file) {
      return res.status(400).json({ status: false, message: 'No valid fields provided for update' });
    }

    const employee = await Employee.findOneAndUpdate(
      { _id: req.params.eid, user: req.user._id },
      updates,
      { new: true, runValidators: true }
    );

    const obj = employee.toObject();
    obj.profile_picture = getPictureUrl(req, obj.profile_picture);

    logger.info(`Employee updated by ${req.user.username}: ${req.params.eid}`);
    res.status(200).json({ status: true, message: 'Employee updated successfully', data: obj });
  } catch (error) {
    if (req.file) fs.unlink(req.file.path, () => {});
    next(error);
  }
};

const deleteEmployee = async (req, res, next) => {
  try {
    const employee = await Employee.findOneAndDelete({ _id: req.query.eid, user: req.user._id });
    if (!employee) {
      return res.status(404).json({ status: false, message: 'Employee not found' });
    }
    if (employee.profile_picture) {
      const filePath = path.join(__dirname, '../../uploads', employee.profile_picture);
      fs.unlink(filePath, () => {});
    }
    logger.info(`Employee deleted by ${req.user.username}: ${req.query.eid}`);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllEmployees,
  searchEmployees,
  createEmployee,
  getEmployeeById,
  updateEmployee,
  deleteEmployee,
};
