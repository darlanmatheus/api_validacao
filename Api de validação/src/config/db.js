const fs = require('fs').promises;
const path = require('path');

const DB_PATH = path.join(__dirname, '../../data');
const USERS_FILE = path.join(DB_PATH, 'users.json');
const POSTS_FILE = path.join(DB_PATH, 'posts.json');

// Ensure data directory exists
const initDB = async () => {
  try {
    await fs.mkdir(DB_PATH, { recursive: true });
    
    // Initialize users file if it doesn't exist
    try {
      await fs.access(USERS_FILE);
    } catch {
      await fs.writeFile(USERS_FILE, JSON.stringify([], null, 2));
    }
    
    // Initialize posts file if it doesn't exist
    try {
      await fs.access(POSTS_FILE);
    } catch {
      await fs.writeFile(POSTS_FILE, JSON.stringify([], null, 2));
    }
    
    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Error initializing database:', error);
    throw error;
  }
};

// Generic function to read from a JSON file
const readFromFile = async (filePath) => {
  try {
    const data = await fs.readFile(filePath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error(`Error reading from ${filePath}:`, error);
    throw error;
  }
};

// Generic function to write to a JSON file
const writeToFile = async (filePath, data) => {
  try {
    await fs.writeFile(filePath, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error(`Error writing to ${filePath}:`, error);
    throw error;
  }
};

module.exports = {
  initDB,
  readFromFile,
  writeToFile,
  USERS_FILE,
  POSTS_FILE
};
