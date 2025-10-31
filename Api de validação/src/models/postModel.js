const { readFromFile, writeToFile, POSTS_FILE } = require('../config/db');

class Post {
  static async create({ title, content, authorId }) {
    const posts = await readFromFile(POSTS_FILE);
    
    const newPost = {
      id: Date.now().toString(),
      title,
      content,
      authorId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    posts.push(newPost);
    await writeToFile(POSTS_FILE, posts);
    
    return newPost;
  }
  
  static async findById(id) {
    const posts = await readFromFile(POSTS_FILE);
    return posts.find(post => post.id === id) || null;
  }
  
  static async findByAuthor(authorId) {
    const posts = await readFromFile(POSTS_FILE);
    return posts.filter(post => post.authorId === authorId);
  }
  
  static async findAll() {
    return await readFromFile(POSTS_FILE);
  }
  
  static async update(id, updates, userId, isAdmin = false) {
    const posts = await readFromFile(POSTS_FILE);
    const postIndex = posts.findIndex(post => post.id === id);
    
    if (postIndex === -1) {
      throw new Error('Post not found');
    }
    
    // Only author or admin can update the post
    if (posts[postIndex].authorId !== userId && !isAdmin) {
      throw new Error('Not authorized to update this post');
    }
    
    const updatedPost = {
      ...posts[postIndex],
      ...updates,
      updatedAt: new Date().toISOString()
    };
    
    posts[postIndex] = updatedPost;
    await writeToFile(POSTS_FILE, posts);
    
    return updatedPost;
  }
  
  static async delete(id, userId, isAdmin = false) {
    const posts = await readFromFile(POSTS_FILE);
    const postIndex = posts.findIndex(post => post.id === id);
    
    if (postIndex === -1) {
      throw new Error('Post not found');
    }
    
    // Only author or admin can delete the post
    if (posts[postIndex].authorId !== userId && !isAdmin) {
      throw new Error('Not authorized to delete this post');
    }
    
    posts.splice(postIndex, 1);
    await writeToFile(POSTS_FILE, posts);
    
    return true;
  }
}

module.exports = Post;
