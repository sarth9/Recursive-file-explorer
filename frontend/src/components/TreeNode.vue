<template>
  <div class="tree-node">
    <!-- Node Content -->
    <div 
      class="node-content flex items-center gap-2 px-2 py-1.5 rounded-md cursor-pointer hover:bg-gray-100 transition-colors duration-150 group"
      :class="{ 'bg-blue-50': isExpanded }"
      @click="handleClick"
    >
      <!-- Expand/Collapse Icon for Folders -->
      <span v-if="isFolder" class="w-5 text-gray-500 text-xs">
        {{ isExpanded ? '▼' : '▶' }}
      </span>
      <span v-else class="w-5"></span>
      
      <!-- Node Icon -->
      <span class="text-lg">
        <span v-if="isFolder" class="text-yellow-500">📁</span>
        <span v-else class="text-gray-500">📄</span>
      </span>
      
      <!-- Node Name -->
      <span class="text-sm text-gray-700 flex-1">{{ node.name }}</span>
      
      <!-- Loading Indicator -->
      <span v-if="isLoadingChildren" class="loading-spinner"></span>
      
      <!-- Action Buttons - Always visible for folders -->
      <div class="flex gap-1" :class="{ 'opacity-100': isFolder, 'opacity-0 group-hover:opacity-100': !isFolder }">
        <!-- New Folder Button (for folders only) -->
        <button 
          v-if="isFolder"
          @click.stop="$emit('create-folder', node)"
          class="p-1 hover:bg-green-100 rounded text-green-600 hover:text-green-700 transition-colors"
          title="New Folder"
        >
          📁+
        </button>
        
        <!-- New File Button (for folders only) -->
        <button 
          v-if="isFolder"
          @click.stop="$emit('create-file', node)"
          class="p-1 hover:bg-blue-100 rounded text-blue-600 hover:text-blue-700 transition-colors"
          title="New File"
        >
          📄+
        </button>
        
        <!-- Rename Button -->
        <button 
          @click.stop="startRename"
          class="p-1 hover:bg-yellow-100 rounded text-yellow-600 hover:text-yellow-700 transition-colors"
          title="Rename"
        >
          ✏️
        </button>
        
        <!-- Delete Button -->
        <button 
          @click.stop="confirmDelete"
          class="p-1 hover:bg-red-100 rounded text-red-600 hover:text-red-700 transition-colors"
          title="Delete"
        >
          🗑️
        </button>
      </div>
    </div>
    
    <!-- Rename Input (when in rename mode) -->
    <div v-if="isRenaming" class="ml-8 mt-1 flex gap-1" @click.stop>
      <input 
        ref="renameInput"
        v-model="newName"
        type="text"
        class="flex-1 px-2 py-1 text-sm border border-blue-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        @keyup.enter="handleRename"
        @keyup.esc="cancelRename"
      >
      <button 
        @click.stop="handleRename"
        class="px-2 py-1 bg-blue-500 text-white text-xs rounded-md hover:bg-blue-600"
      >
        Save
      </button>
      <button 
        @click.stop="cancelRename"
        class="px-2 py-1 bg-gray-300 text-gray-700 text-xs rounded-md hover:bg-gray-400"
      >
        Cancel
      </button>
    </div>
    
    <!-- Children (Rendered Recursively) -->
    <div v-if="isExpanded" class="ml-4 border-l-2 border-gray-100">
      <!-- Show loading state -->
      <div v-if="isLoadingChildren" class="ml-4 py-2 text-sm text-gray-500">
        Loading...
      </div>
      
      <!-- Show children when loaded -->
      <template v-else>
        <TreeNode
          v-for="child in children"
          :key="child._id"
          :node="child"
          :depth="depth + 1"
          @node-click="$emit('node-click', $event)"
          @create-folder="$emit('create-folder', $event)"
          @create-file="$emit('create-file', $event)"
          @delete="handleChildDelete"
          @update="handleChildUpdate"
          @refresh="$emit('refresh')"
        />
      </template>
      
      
    </div>
  </div>
</template>

<script setup>
import { ref, computed, nextTick } from 'vue';
import { useFolder } from '../composables/useFolder';
import { updateNode as updateNodeApi, deleteNode } from '../services/api';

const props = defineProps({
  node: {
    type: Object,
    required: true
  },
  depth: {
    type: Number,
    default: 0
  }
});

const emit = defineEmits(['node-click', 'create-folder', 'create-file', 'delete', 'update', 'refresh']);

const { children, isLoading, fetchChildren, isLoaded, clearCache } = useFolder();
const isExpanded = ref(false);
const isRenaming = ref(false);
const newName = ref(props.node.name);
const renameInput = ref(null);

const isFolder = computed(() => props.node.type === 'folder');
const isLoadingChildren = computed(() => isLoading.value);

const handleClick = async () => {
  if (!isFolder.value) {
    emit('node-click', props.node);
    return;
  }
  
  // Toggle expansion
  isExpanded.value = !isExpanded.value;
  
  // Lazy load children if expanding for the first time
  if (isExpanded.value && !isLoaded(props.node._id)) {
    await fetchChildren(props.node._id);
  }
  
  emit('node-click', props.node);
};

// Rename functions
const startRename = (event) => {
  event.stopPropagation();
  isRenaming.value = true;
  newName.value = props.node.name;
  nextTick(() => {
    renameInput.value?.focus();
  });
};

const cancelRename = () => {
  isRenaming.value = false;
  newName.value = props.node.name;
};

const handleRename = async () => {
  if (!newName.value.trim() || newName.value === props.node.name) {
    cancelRename();
    return;
  }
  
  try {
    const response = await updateNodeApi(props.node._id, { name: newName.value.trim() });
    
    // Update local node data
    const updatedNode = { ...props.node, name: newName.value.trim() };
    emit('update', updatedNode);
    
    // Clear cache for parent folder to force refresh
    if (props.node.parentId) {
      clearCache(props.node.parentId);
    }
    
    isRenaming.value = false;
  } catch (error) {
    alert('Failed to rename: ' + error.message);
  }
};

// Delete functions
const confirmDelete = (event) => {
  event.stopPropagation();
  if (confirm(`Are you sure you want to delete "${props.node.name}"?`)) {
    handleDelete();
  }
};

const handleDelete = async () => {
  try {
    await deleteNode(props.node._id);
    
    // Clear cache for parent folder
    if (props.node.parentId) {
      clearCache(props.node.parentId);
    }
    
    emit('delete', props.node);
    emit('refresh');
  } catch (error) {
    alert('Failed to delete: ' + error.message);
  }
};

// Handle child events
const handleChildDelete = (childNode) => {
  emit('delete', childNode);
  
  // Refresh children list
  if (isExpanded.value) {
    fetchChildren(props.node._id, true);
  }
};

const handleChildUpdate = (childNode) => {
  emit('update', childNode);
  
  // Update local children if expanded
  if (isExpanded.value) {
    const index = children.value.findIndex(c => c._id === childNode._id);
    if (index !== -1) {
      children.value[index] = childNode;
    }
  }
};
</script>

<style scoped>
.tree-node {
  position: relative;
  width: 100%;
}

.node-content {
  user-select: none;
  position: relative;
  z-index: 1;
}

/* Make buttons more clickable */
button {
  cursor: pointer;
  position: relative;
  z-index: 10;
  pointer-events: auto;
}

.loading-spinner {
  display: inline-block;
  width: 1rem;
  height: 1rem;
  border: 2px solid #e5e7eb;
  border-top-color: #3b82f6;
  border-radius: 9999px;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* Ensure buttons are always clickable */
.node-content button {
  pointer-events: auto;
}

/* Improve hover states */
.node-content button:hover {
  transform: scale(1.1);
}

/* Animation for expanding/collapsing */
.children-container {
  animation: slideDown 0.2s ease-out;
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>