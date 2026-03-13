# Recursive File Explorer - MEVN Stack Project

A production-quality recursive file explorer built with MongoDB, Express.js, Vue 3, and Node.js. Features lazy loading, hierarchical data visualization, and a clean, responsive UI.

## 📋 Project Overview

This application demonstrates a nested file/folder explorer similar to a file system sidebar. It implements:
- Recursive tree rendering with Vue 3 components
- Lazy loading - folders load content only when expanded
- Self-referencing MongoDB schema for hierarchical data
- Clean, responsive UI with Tailwind CSS
- RESTful API with Express.js

## 🛠️ Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database with Mongoose ODM
- **Self-referencing schema** - For hierarchical data

### Frontend
- **Vue 3** - Composition API
- **Tailwind CSS** - Styling
- **Axios** - HTTP client
- **Vite** - Build tool

## 🏗️ Architecture

### Database Schema (Self-referencing)
```javascript
{
  name: String,        // File/folder name
  type: String,        // 'file' or 'folder'
  parentId: ObjectId,  // Reference to parent folder (null for root)
  createdAt: Date,
  updatedAt: Date
}