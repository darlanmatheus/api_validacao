const bcrypt = require('bcryptjs');
const { readFromFile, writeToFile, USERS_FILE } = require('../config/db');

const SALT_ROUNDS = 10;

class User {
  static async create({ username, email, password, role = 'user' }) {
    const users = await readFromFile(USERS_FILE);
    
    // Check if user already exists
    if (users.some(user => user.email === email)) {
      throw new Error('User with this email already exists');
    }
    
    // Hash password
    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
    
    const newUser = {
      id: Date.now().toString(),
      username,
      email,
      password: hashedPassword,
      role,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    users.push(newUser);
    await writeToFile(USERS_FILE, users);
    
    // Don't return password hash
    const { password: _, ...userWithoutPassword } = newUser;
    return userWithoutPassword;
  }
  
  static async findByEmail(email) {
    const users = await readFromFile(USERS_FILE);
    return users.find(user => user.email === email);
  }
  
  static async findById(id) {
    const users = await readFromFile(USERS_FILE);
    const user = users.find(user => user.id === id);
    if (!user) return null;
    
    // Don't return password hash
    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }
  
  static async validatePassword(user, password) {
    return bcrypt.compare(password, user.password);
  }
  
  static async update(id, updates) {
    const users = await readFromFile(USERS_FILE);
    const userIndex = users.findIndex(user => user.id === id);
    
    if (userIndex === -1) {
      throw new Error('User not found');
    }
    
    // Don't allow updating password directly
    if (updates.password) {
      throw new Error('Use changePassword method to update password');
    }
    
    const updatedUser = {
      ...users[userIndex],
      ...updates,
      updatedAt: new Date().toISOString()
    };
    
    users[userIndex] = updatedUser;
    await writeToFile(USERS_FILE, users);
    
    // Don't return password hash
    const { password: _, ...userWithoutPassword } = updatedUser;
    return userWithoutPassword;
  }
  
  static async delete(id) {
    const users = await readFromFile(USERS_FILE);
    const filteredUsers = users.filter(user => user.id !== id);
    
    if (users.length === filteredUsers.length) {
      throw new Error('User not found');
    }
    
    await writeToFile(USERS_FILE, filteredUsers);
    return true;
  }
  
  static async changePassword(id, currentPassword, newPassword) {
    const users = await readFromFile(USERS_FILE);
    const userIndex = users.findIndex(user => user.id === id);
    
    if (userIndex === -1) {
      throw new Error('User not found');
    }
    
    const user = users[userIndex];
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    
    if (!isMatch) {
      throw new Error('Current password is incorrect');
    }
    
    const hashedPassword = await bcrypt.hash(newPassword, SALT_ROUNDS);
    user.password = hashedPassword;
    user.updatedAt = new Date().toISOString();
    
    await writeToFile(USERS_FILE, users);
    return true;
  }
}

module.exports = User;
