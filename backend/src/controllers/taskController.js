import * as Task from '../models/taskModel.js';
import * as User from '../models/userModel.js';

/**
 * Retrieve all tasks
 */
export async function getAllTasks(req, res) {
  try {
    const tasks = await Task.findAllTasks();
    res.status(200).json({
      status: 'success',
      tasks
    });
  } catch (err) {
    console.error('Failed to retrieve tasks:', err);
    res.status(500).json({ error: 'Server error retrieving task board.' });
  }
}

/**
 * Create a new task
 */
export async function createTask(req, res) {
  // Role Gate: Only Admin and Manager can create tasks
  if (req.user?.role !== 'admin' && req.user?.role !== 'manager') {
    return res.status(403).json({ error: 'Forbidden. Only administrators and managers can create tasks.' });
  }

  const { title, description, status, priority, due_date, assigned_to } = req.body;

  if (!title || !title.trim()) {
    return res.status(400).json({ error: 'Task title is a required field.' });
  }

  const validStatuses = ['todo', 'in_progress', 'completed'];
  if (status && !validStatuses.includes(status)) {
    return res.status(400).json({ error: 'Invalid task status. Must be todo, in_progress, or completed.' });
  }

  const validPriorities = ['low', 'medium', 'high'];
  if (priority && !validPriorities.includes(priority)) {
    return res.status(400).json({ error: 'Invalid task priority. Must be low, medium, or high.' });
  }

  try {
    // If assigned_to is provided, verify user exists
    if (assigned_to) {
      const assignee = await User.findById(assigned_to);
      if (!assignee) {
        return res.status(400).json({ error: 'Assigned employee profile not found.' });
      }
    }

    const newTask = await Task.createTask({
      title,
      description,
      status: status || 'todo',
      priority: priority || 'medium',
      due_date: due_date || null,
      assigned_to: assigned_to || null,
      created_by: req.user.id
    });

    res.status(201).json({
      status: 'success',
      message: 'Task created successfully!',
      task: newTask
    });
  } catch (err) {
    console.error('Failed to create task:', err);
    res.status(500).json({ error: 'Server error creating task.' });
  }
}

/**
 * Update an existing task
 */
export async function updateTask(req, res) {
  const { id } = req.params;
  const { title, description, status, priority, due_date, assigned_to } = req.body;

  try {
    const existingTask = await Task.findTaskById(id);
    if (!existingTask) {
      return res.status(404).json({ error: 'Task not found.' });
    }

    // Role Gate validation
    if (req.user?.role === 'employee') {
      // Standard employees can only update the 'status' field
      const requestedKeys = Object.keys(req.body).filter(k => req.body[k] !== undefined);
      const invalidKeysForEmployee = requestedKeys.filter(k => k !== 'status');

      if (invalidKeysForEmployee.length > 0) {
        return res.status(403).json({ 
          error: 'Forbidden. Standard employees are restricted to updating task status only.' 
        });
      }
    } else if (req.user?.role !== 'admin' && req.user?.role !== 'manager') {
      return res.status(403).json({ error: 'Forbidden. Insufficient permissions to update tasks.' });
    }

    // If changing assignee, verify the user exists
    if (assigned_to !== undefined && assigned_to !== null) {
      const assignee = await User.findById(assigned_to);
      if (!assignee) {
        return res.status(400).json({ error: 'Assigned employee profile not found.' });
      }
    }

    // Validate status and priority values if provided
    const validStatuses = ['todo', 'in_progress', 'completed'];
    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid task status. Must be todo, in_progress, or completed.' });
    }

    const validPriorities = ['low', 'medium', 'high'];
    if (priority && !validPriorities.includes(priority)) {
      return res.status(400).json({ error: 'Invalid task priority. Must be low, medium, or high.' });
    }

    // If employee, force update fields other than status to remain their existing values
    const updatePayload = {
      title: req.user?.role === 'employee' ? existingTask.title : title,
      description: req.user?.role === 'employee' ? existingTask.description : description,
      status: status !== undefined ? status : existingTask.status,
      priority: req.user?.role === 'employee' ? existingTask.priority : priority,
      due_date: req.user?.role === 'employee' ? existingTask.due_date : due_date,
      assigned_to: req.user?.role === 'employee' ? existingTask.assigned_to : assigned_to,
    };

    const updatedTask = await Task.updateTask(id, updatePayload);

    res.status(200).json({
      status: 'success',
      message: 'Task updated successfully!',
      task: updatedTask
    });
  } catch (err) {
    console.error('Failed to update task:', err);
    res.status(500).json({ error: 'Server error updating task.' });
  }
}

/**
 * Delete a task
 */
export async function deleteTask(req, res) {
  // Role Gate: Only Admin and Manager can delete tasks
  if (req.user?.role !== 'admin' && req.user?.role !== 'manager') {
    return res.status(403).json({ error: 'Forbidden. Only administrators and managers can delete tasks.' });
  }

  const { id } = req.params;

  try {
    const existingTask = await Task.findTaskById(id);
    if (!existingTask) {
      return res.status(404).json({ error: 'Task not found.' });
    }

    const deleted = await Task.deleteTask(id);
    if (!deleted) {
      return res.status(500).json({ error: 'Failed to delete task.' });
    }

    res.status(200).json({
      status: 'success',
      message: 'Task successfully deleted.',
      id: parseInt(id)
    });
  } catch (err) {
    console.error('Failed to delete task:', err);
    res.status(500).json({ error: 'Server error deleting task.' });
  }
}
