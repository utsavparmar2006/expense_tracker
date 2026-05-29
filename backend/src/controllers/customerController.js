import * as Customer from '../models/customerModel.js';

/**
 * Retrieve all customers in database
 */
export async function getAllCustomers(req, res) {
  try {
    const customers = await Customer.findAllCustomers();
    res.status(200).json({
      status: 'success',
      customers
    });
  } catch (err) {
    console.error('Failed to retrieve customers:', err);
    res.status(500).json({ error: 'Server error retrieving customer ledger.' });
  }
}

/**
 * Register a new customer record
 */
export async function createCustomer(req, res) {
  const {
    first_name,
    last_name,
    email,
    phone,
    address,
    city,
    state,
    country,
    postal_code
  } = req.body;

  if (!first_name || !first_name.trim()) {
    return res.status(400).json({ error: 'Customer first name is a required parameter.' });
  }

  try {
    const newCustomer = await Customer.createCustomer({
      first_name,
      last_name,
      email,
      phone,
      address,
      city,
      state,
      country,
      postal_code
    });

    res.status(201).json({
      status: 'success',
      message: 'Customer profile registered successfully!',
      customer: newCustomer
    });
  } catch (err) {
    console.error('Failed to register customer:', err);
    res.status(500).json({ error: 'Server error registering customer profile.' });
  }
}

/**
 * Update an existing customer record
 */
export async function updateCustomer(req, res) {
  const { id } = req.params;
  const {
    first_name,
    last_name,
    email,
    phone,
    address,
    city,
    state,
    country,
    postal_code
  } = req.body;

  if (!first_name || !first_name.trim()) {
    return res.status(400).json({ error: 'Customer first name is a required parameter.' });
  }

  try {
    const customer = await Customer.findCustomerById(id);
    if (!customer) {
      return res.status(404).json({ error: 'Customer profile not found.' });
    }

    const updatedCustomer = await Customer.updateCustomer(id, {
      first_name,
      last_name,
      email,
      phone,
      address,
      city,
      state,
      country,
      postal_code
    });

    res.status(200).json({
      status: 'success',
      message: 'Customer details updated successfully!',
      customer: updatedCustomer
    });
  } catch (err) {
    console.error('Failed to update customer details:', err);
    res.status(500).json({ error: 'Server error updating customer profile details.' });
  }
}

/**
 * Delete a customer record from database
 */
export async function deleteCustomer(req, res) {
  const { id } = req.params;

  try {
    const customer = await Customer.findCustomerById(id);
    if (!customer) {
      return res.status(404).json({ error: 'Customer profile not found.' });
    }

    const deleted = await Customer.deleteCustomer(id);
    if (!deleted) {
      return res.status(500).json({ error: 'Failed to purge customer profile.' });
    }

    res.status(200).json({
      status: 'success',
      message: 'Customer profile purged successfully!',
      id: parseInt(id)
    });
  } catch (err) {
    console.error('Failed to purge customer record:', err);
    res.status(500).json({ error: 'Server error purging customer profile.' });
  }
}
