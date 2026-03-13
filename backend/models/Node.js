/**
 * Node Model
 * Self-referencing schema for hierarchical file/folder structure
 * Each document can reference a parent document of the same type
 */

const mongoose = require('mongoose');

const nodeSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    maxlength: [100, 'Name cannot exceed 100 characters']
  },
  type: {
    type: String,
    required: [true, 'Type is required'],
    enum: {
      values: ['file', 'folder'],
      message: 'Type must be either file or folder'
    }
  },
  parentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Node',
    default: null,
    index: true // Index for faster queries
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true // Automatically manage createdAt and updatedAt
});

// Compound index for efficient queries
nodeSchema.index({ parentId: 1, type: 1 });
nodeSchema.index({ name: 1, parentId: 1 }, { unique: true });

// Virtual for children (not stored in DB, populated when needed)
nodeSchema.virtual('children', {
  ref: 'Node',
  localField: '_id',
  foreignField: 'parentId'
});

// Pre-save middleware to update timestamps
nodeSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Method to check if node is a folder
nodeSchema.methods.isFolder = function() {
  return this.type === 'folder';
};

// Method to check if node is a file
nodeSchema.methods.isFile = function() {
  return this.type === 'file';
};

// Static method to get root nodes
nodeSchema.statics.getRootNodes = function() {
  return this.find({ parentId: null }).sort({ type: -1, name: 1 });
};

// Static method to get children with count
nodeSchema.statics.getChildrenWithCount = async function(parentId) {
  const children = await this.find({ parentId }).sort({ type: -1, name: 1 });
  const count = await this.countDocuments({ parentId });
  return { children, count };
};

const Node = mongoose.model('Node', nodeSchema);

module.exports = Node;