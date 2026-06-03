import * as User from '../models/userModel.js';
import bcrypt from 'bcryptjs';

/**
 * Retrieve all employees in the corporate directory
 */
export async function getAllEmployees(req, res) {
  try {
    const employees = await User.findAllUsers();
    res.status(200).json({
      status: 'success',
      employees
    });
  } catch (err) {
    console.error('Failed to retrieve employees:', err);
    res.status(500).json({ error: 'Server error retrieving staff directory.' });
  }
}

/**
 * Register a new employee (Admin-only action)
 */
export async function createEmployee(req, res) {
  // Authorization check (Only admins can register new employee profiles)
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ error: 'Forbidden. Only administrators can register new employee accounts.' });
  }

  const {
    first_name,
    last_name,
    email,
    phone,
    password,
    role,
    department,
    salary,
    hire_date,
    profile_image
  } = req.body;

  // Basic validation guards
  if (!first_name || !first_name.trim()) {
    return res.status(400).json({ error: 'First name is a required field.' });
  }
  if (!email || !email.trim()) {
    return res.status(400).json({ error: 'Email address is a required field.' });
  }
  if (!password || password.trim().length < 6) {
    return res.status(400).json({ error: 'A secure password of at least 6 characters is required.' });
  }

  const validRoles = ['admin', 'manager', 'employee'];
  if (role && !validRoles.includes(role)) {
    return res.status(400).json({ error: 'Invalid system role selected.' });
  }

  if (salary !== undefined && (isNaN(parseFloat(salary)) || parseFloat(salary) < 0)) {
    return res.status(400).json({ error: 'Salary must be a positive decimal number.' });
  }

  try {
    // Check if email already registered
    const existingUser = await User.findByEmail(email);
    if (existingUser) {
      return res.status(400).json({ error: `An employee account with email "${email.trim()}" already exists.` });
    }

    // Hash password securely
    const hashedPassword = await bcrypt.hash(password, 10);

    const newEmployee = await User.createUserWithHR({
      first_name,
      last_name,
      email,
      phone,
      password: hashedPassword,
      role: role || 'employee',
      department: department || 'Operations',
      salary: salary ? parseFloat(salary) : 0,
      hire_date: hire_date || new Date().toISOString().split('T')[0],
      profile_image
    });

    res.status(201).json({
      status: 'success',
      message: 'Employee registered successfully!',
      employee: newEmployee
    });
  } catch (err) {
    console.error('Failed to create employee profile:', err);
    res.status(500).json({ error: 'Server error registering employee profile.' });
  }
}

/**
 * Update an existing employee profile (Admin-only action)
 */
export async function updateEmployee(req, res) {
  // Authorization check (Only admins can modify employee profiles)
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ error: 'Forbidden. Only administrators can update employee accounts.' });
  }

  const { id } = req.params;
  const {
    first_name,
    last_name,
    phone,
    role,
    department,
    salary,
    hire_date,
    is_active,
    profile_image
  } = req.body;

  if (!first_name || !first_name.trim()) {
    return res.status(400).json({ error: 'First name is a required field.' });
  }

  const validRoles = ['admin', 'manager', 'employee'];
  if (role && !validRoles.includes(role)) {
    return res.status(400).json({ error: 'Invalid system role selected.' });
  }

  if (salary !== undefined && (isNaN(parseFloat(salary)) || parseFloat(salary) < 0)) {
    return res.status(400).json({ error: 'Salary must be a positive decimal number.' });
  }

  try {
    const existingEmployee = await User.findById(id);
    if (!existingEmployee) {
      return res.status(404).json({ error: 'Employee profile not found.' });
    }

    const updatedEmployee = await User.updateUserWithHR(id, {
      first_name,
      last_name,
      phone,
      role: role || existingEmployee.role,
      department: department || existingEmployee.department,
      salary: salary !== undefined ? parseFloat(salary) : existingEmployee.salary,
      hire_date: hire_date || existingEmployee.hire_date,
      is_active: is_active !== undefined ? is_active : existingEmployee.is_active,
      profile_image: profile_image || existingEmployee.profile_image
    });

    res.status(200).json({
      status: 'success',
      message: 'Employee profile updated successfully!',
      employee: updatedEmployee
    });
  } catch (err) {
    console.error('Failed to update employee profile:', err);
    res.status(500).json({ error: 'Server error updating employee profile.' });
  }
}

/**
 * Purge employee profile from database (Admin-only action)
 */
export async function deleteEmployee(req, res) {
  // Authorization check (Only admins can purge employee accounts)
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ error: 'Forbidden. Only administrators can delete employee accounts.' });
  }

  const { id } = req.params;

  // Self-deletion check (An admin cannot delete their own account!)
  if (req.user.id === parseInt(id)) {
    return res.status(400).json({ error: 'Relational Safety Guard: You cannot delete your own active administrator account!' });
  }

  try {
    const existingEmployee = await User.findById(id);
    if (!existingEmployee) {
      return res.status(404).json({ error: 'Employee profile not found.' });
    }

    const deleted = await User.deleteUser(id);
    if (!deleted) {
      return res.status(500).json({ error: 'Failed to purge employee profile.' });
    }

    res.status(200).json({
      status: 'success',
      message: 'Employee account purged from system successfully!',
      id: parseInt(id)
    });
  } catch (err) {
    console.error('Failed to delete employee profile:', err);
    res.status(500).json({ error: 'Server error purging employee profile.' });
  }
}
