/**
 * Node Routes
 * Defines all API endpoints for file/folder operations
 * IMPORTANT: Order matters - more specific routes must come before dynamic routes
 */

const express = require('express');
const router = express.Router();
const {
  getRootNodes,
  getChildrenByParentId,
  createNode,
  deleteNode,
  updateNode
} = require('../controllers/nodeController');

// IMPORTANT: Order these routes from most specific to least specific

// GET /api/nodes/root - Get all root nodes (MUST come before /:parentId)
router.get('/root', getRootNodes);

// POST /api/nodes - Create new node
router.post('/', createNode);

// GET /api/nodes/:parentId - Get children by parent ID (dynamic route comes after specific ones)
router.get('/:parentId', getChildrenByParentId);

// DELETE /api/nodes/:id - Delete node
router.delete('/:id', deleteNode);

// PATCH /api/nodes/:id - Update node
router.patch('/:id', updateNode);

module.exports = router;