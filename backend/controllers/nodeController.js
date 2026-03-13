/**
 * Node Controller
 * Handles all business logic for file/folder operations
 */

const Node = require('../models/Node');
const asyncHandler = require('../utils/asyncHandler');
const mongoose = require('mongoose');

// @desc    Get root nodes (parentId = null)
// @route   GET /api/nodes/root
// @access  Public
const getRootNodes = asyncHandler(async (req, res) => {
  console.log('Fetching root nodes...');
  const rootNodes = await Node.find({ parentId: null }).sort({ type: -1, name: 1 });
  
  console.log(`Found ${rootNodes.length} root nodes`);
  res.status(200).json({
    success: true,
    count: rootNodes.length,
    data: rootNodes
  });
});

// @desc    Get children by parent ID
// @route   GET /api/nodes/:parentId
// @access  Public
const getChildrenByParentId = asyncHandler(async (req, res) => {
  const { parentId } = req.params;
  
  console.log(`Fetching children for parentId: ${parentId}`);

  // Validate parentId
  if (parentId === 'null' || parentId === 'undefined') {
    return res.status(400).json({
      success: false,
      error: 'Invalid parent ID'
    });
  }

  // Handle root query
  if (parentId === 'root') {
    const children = await Node.find({ parentId: null }).sort({ type: -1, name: 1 });
    return res.status(200).json({
      success: true,
      count: children.length,
      data: children
    });
  }

  // Validate ObjectId format
  if (!mongoose.Types.ObjectId.isValid(parentId)) {
    return res.status(400).json({
      success: false,
      error: 'Invalid parent ID format'
    });
  }

  // Check if parent exists
  const parentExists = await Node.findById(parentId);
  if (!parentExists) {
    return res.status(404).json({
      success: false,
      error: 'Parent folder not found'
    });
  }

  // Fetch children
  const children = await Node.find({ parentId }).sort({ type: -1, name: 1 });
  
  console.log(`Found ${children.length} children for parent ${parentId}`);
  res.status(200).json({
    success: true,
    count: children.length,
    data: children
  });
});

// @desc    Create new node (file/folder)
// @route   POST /api/nodes
// @access  Public
const createNode = asyncHandler(async (req, res) => {
  console.log('========== CREATE NODE REQUEST ==========');
  console.log('Request Body:', req.body);
  
  const { name, type, parentId } = req.body;

  // Validation
  if (!name) {
    console.log('Validation failed: Missing name');
    return res.status(400).json({
      success: false,
      error: 'Please provide a name'
    });
  }

  if (!type) {
    console.log('Validation failed: Missing type');
    return res.status(400).json({
      success: false,
      error: 'Please provide a type (file or folder)'
    });
  }

  // Validate type
  if (type !== 'file' && type !== 'folder') {
    console.log('Validation failed: Invalid type:', type);
    return res.status(400).json({
      success: false,
      error: 'Type must be either "file" or "folder"'
    });
  }

  console.log('Creating node with:', { name, type, parentId: parentId || 'root' });

  // Check if parent exists and is a folder (if parentId is provided)
  if (parentId) {
    console.log('Checking if parent exists:', parentId);
    
    // Validate parent ObjectId
    if (!mongoose.Types.ObjectId.isValid(parentId)) {
      console.log('Invalid parent ID format:', parentId);
      return res.status(400).json({
        success: false,
        error: 'Invalid parent ID format'
      });
    }
    
    const parentExists = await Node.findOne({ _id: parentId, type: 'folder' });
    if (!parentExists) {
      console.log('Parent not found or is not a folder:', parentId);
      return res.status(404).json({
        success: false,
        error: 'Parent folder not found or is not a folder'
      });
    }
    console.log('Parent found:', parentExists.name);
  }

  // Check for duplicate name in same parent
  console.log('Checking for duplicate name in parent:', parentId || 'root');
  const existingNode = await Node.findOne({
    name: name,
    parentId: parentId || null
  });

  if (existingNode) {
    console.log('Duplicate found:', existingNode);
    return res.status(400).json({
      success: false,
      error: 'A file/folder with this name already exists in this location'
    });
  }

  try {
    // Create the node
    const nodeData = {
      name: name.trim(),
      type: type,
      parentId: parentId || null
    };
    
    console.log('Creating node with data:', nodeData);
    const node = await Node.create(nodeData);
    
    console.log('Node created successfully:', node);
    
    res.status(201).json({
      success: true,
      data: node
    });
  } catch (error) {
    console.error('Error creating node:', error);
    
    // Handle duplicate key error (just in case)
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        error: 'A file/folder with this name already exists'
      });
    }
    
    // Handle validation errors
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(e => e.message);
      return res.status(400).json({
        success: false,
        error: messages.join(', ')
      });
    }
    
    throw error;
  }
});

// @desc    Delete node (file/folder)
// @route   DELETE /api/nodes/:id
// @access  Public
const deleteNode = asyncHandler(async (req, res) => {
  const { id } = req.params;
  
  console.log('========== DELETE NODE REQUEST ==========');
  console.log('Deleting node with ID:', id);

  // Validate ID
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({
      success: false,
      error: 'Invalid node ID format'
    });
  }

  const node = await Node.findById(id);

  if (!node) {
    console.log('Node not found:', id);
    return res.status(404).json({
      success: false,
      error: 'Node not found'
    });
  }

  console.log('Found node to delete:', node);

  // If it's a folder, recursively delete all children
  if (node.type === 'folder') {
    console.log('Folder detected, recursively deleting children...');
    await deleteChildrenRecursive(node._id);
  }

  await node.deleteOne();
  console.log('Node deleted successfully');

  res.status(200).json({
    success: true,
    message: 'Node deleted successfully'
  });
});

// @desc    Update node (rename or move)
// @route   PATCH /api/nodes/:id
// @access  Public
const updateNode = asyncHandler(async (req, res) => {
  console.log('========== UPDATE NODE REQUEST ==========');
  console.log('Params:', req.params);
  console.log('Body:', req.body);
  
  const { name, parentId } = req.body;
  const { id } = req.params;

  // Validate ID
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({
      success: false,
      error: 'Invalid node ID format'
    });
  }

  // Find the node
  const node = await Node.findById(id);

  if (!node) {
    console.log('Node not found with ID:', id);
    return res.status(404).json({
      success: false,
      error: 'Node not found'
    });
  }

  console.log('Found node:', node);

  // Update name if provided
  if (name !== undefined) {
    console.log('Updating name from:', node.name, 'to:', name);
    
    // Validate name
    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        error: 'Name cannot be empty'
      });
    }
    
    // Check for duplicate name in the same parent
    const existingNode = await Node.findOne({
      name: name.trim(),
      parentId: parentId !== undefined ? parentId : node.parentId,
      _id: { $ne: id }
    });

    if (existingNode) {
      console.log('Duplicate name found:', existingNode);
      return res.status(400).json({
        success: false,
        error: 'A file/folder with this name already exists in this location'
      });
    }
    
    node.name = name.trim();
  }

  // Update parent if provided
  if (parentId !== undefined) {
    console.log('Updating parentId from:', node.parentId, 'to:', parentId);
    
    // Check if moving to root
    if (parentId === null || parentId === 'null') {
      node.parentId = null;
    } else {
      // Validate new parent ID
      if (!mongoose.Types.ObjectId.isValid(parentId)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid parent ID format'
        });
      }
      
      // Check if new parent exists and is a folder
      const newParent = await Node.findOne({ _id: parentId, type: 'folder' });
      if (!newParent) {
        console.log('Error: New parent not found or is not a folder:', parentId);
        return res.status(400).json({
          success: false,
          error: 'New parent must be a folder'
        });
      }
      
      // Prevent moving a folder into itself or its descendants
      if (node.type === 'folder') {
        let currentParent = await Node.findById(parentId);
        while (currentParent) {
          if (currentParent._id.toString() === node._id.toString()) {
            console.log('Error: Cannot move folder into itself');
            return res.status(400).json({
              success: false,
              error: 'Cannot move a folder into itself'
            });
          }
          currentParent = currentParent.parentId ? await Node.findById(currentParent.parentId) : null;
        }
      }
      
      node.parentId = parentId;
    }
  }

  // Save the updated node
  try {
    await node.save();
    console.log('Node updated successfully:', node);
  } catch (saveError) {
    console.error('Error saving node:', saveError);
    
    if (saveError.code === 11000) {
      return res.status(400).json({
        success: false,
        error: 'A file/folder with this name already exists'
      });
    }
    
    throw saveError;
  }

  res.status(200).json({
    success: true,
    data: node
  });
});

// Helper function to recursively delete children
async function deleteChildrenRecursive(parentId) {
  console.log(`Recursively deleting children of: ${parentId}`);
  const children = await Node.find({ parentId });
  
  for (const child of children) {
    console.log(`Deleting child: ${child.name} (${child.type})`);
    if (child.type === 'folder') {
      await deleteChildrenRecursive(child._id);
    }
    await child.deleteOne();
  }
}

module.exports = {
  getRootNodes,
  getChildrenByParentId,
  createNode,
  deleteNode,
  updateNode
};