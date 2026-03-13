<template>
  <div class="file-explorer">
    <div class="explorer-header">
      <div class="explorer-title">
        <span>📂</span>
        <span>File Explorer</span>
      </div>
      
      <!-- Breadcrumb Navigation -->
      <div v-if="currentPath.length" class="text-sm text-gray-600 flex items-center">
        <button 
          @click="navigateToRoot" 
          class="hover:text-blue-600 hover:underline mr-1"
          title="Go to root"
        >
          Root
        </button>
        <span v-for="(folder, index) in currentPath" :key="folder._id" class="inline-flex items-center">
          <span class="mx-1 text-gray-400">/</span>
          <button 
            @click="navigateToFolder(folder, index)"
            class="hover:text-blue-600 hover:underline"
          >
            {{ folder.name }}
          </button>
        </span>
      </div>
      
      <!-- New Item Button -->
      <div class="flex gap-2">
        <button 
          @click="openCreateModal(null, 'folder')"
          class="px-3 py-1 bg-green-500 text-white rounded-md text-sm hover:bg-green-600 transition-colors flex items-center gap-1"
        >
          <span>📁</span> New Folder
        </button>
        <button 
          @click="openCreateModal(null, 'file')"
          class="px-3 py-1 bg-blue-500 text-white rounded-md text-sm hover:bg-blue-600 transition-colors flex items-center gap-1"
        >
          <span>📄</span> New File
        </button>
      </div>
    </div>
    
    <!-- File Tree -->
    <FileTree 
      ref="fileTree"
      @node-click="handleNodeClick"
      @create-folder="(node) => openCreateModal(node, 'folder')"
      @create-file="(node) => openCreateModal(node, 'file')"
      @delete="handleDelete"
      @update="handleUpdate"
    />
    
    <!-- Create Item Modal -->
    <div v-if="showCreateModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg p-6 w-96">
        <h3 class="text-lg font-semibold mb-4">
          {{ createModalTitle }}
        </h3>
        <input 
          v-model="newItemName"
          type="text"
          :placeholder="`Enter ${newItemType} name`"
          class="w-full px-3 py-2 border border-gray-300 rounded-md mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
          @keyup.enter="createItem"
        >
        <div class="flex justify-end gap-2">
          <button 
            @click="showCreateModal = false"
            class="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-md"
          >
            Cancel
          </button>
          <button 
            @click="createItem"
            class="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600"
            :disabled="!newItemName.trim()"
          >
            Create
          </button>
        </div>
      </div>
    </div>
    
    <!-- Success/Error Toast -->
    <div v-if="toast.show" 
         class="fixed bottom-4 right-4 px-4 py-2 rounded-md shadow-lg transition-all duration-300"
         :class="toast.type === 'success' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'">
      {{ toast.message }}
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import FileTree from '../components/FileTree.vue';
import { createNode } from '../services/api';

const fileTree = ref(null);
const currentPath = ref([]);
const showCreateModal = ref(false);
const newItemName = ref('');
const newItemType = ref('folder');
const selectedParent = ref(null);
const createModalTitle = ref('Create New Folder');
const toast = ref({ show: false, message: '', type: 'success' });

// Navigation
const handleNodeClick = (node) => {
  if (node.type === 'folder') {
    // Check if folder is already in path
    const existingIndex = currentPath.value.findIndex(f => f._id === node._id);
    if (existingIndex === -1) {
      currentPath.value.push(node);
    } else {
      // If already in path, slice to that point
      currentPath.value = currentPath.value.slice(0, existingIndex + 1);
    }
  }
};

const navigateToRoot = () => {
  currentPath.value = [];
};

const navigateToFolder = (folder, index) => {
  currentPath.value = currentPath.value.slice(0, index + 1);
};

// Create operations
const openCreateModal = (parentNode, type) => {
  selectedParent.value = parentNode;
  newItemType.value = type;
  createModalTitle.value = parentNode 
    ? `Create New ${type === 'folder' ? 'Folder' : 'File'} in "${parentNode.name}"` 
    : `Create New ${type === 'folder' ? 'Folder' : 'File'} at Root`;
  newItemName.value = '';
  showCreateModal.value = true;
};

const createItem = async () => {
  if (!newItemName.value.trim()) return;
  
  try {
    console.log('Creating item:', {
      name: newItemName.value,
      type: newItemType.value,
      parentId: selectedParent.value?._id || null
    });
    
    const response = await createNode({
      name: newItemName.value,
      type: newItemType.value,
      parentId: selectedParent.value?._id || null
    });
    
    console.log('Create response:', response);
    
    // Show success message
    showToast(`${newItemType.value === 'folder' ? 'Folder' : 'File'} created successfully!`, 'success');
    
    // Close modal
    showCreateModal.value = false;
    newItemName.value = '';
    
    // Refresh the tree
    setTimeout(() => {
      window.location.reload();
    }, 1000);
    
  } catch (error) {
    console.error('Create failed:', error);
    showToast('Failed to create: ' + error.message, 'error');
  }
};

// Delete operation
const handleDelete = (node) => {
  showToast(`"${node.name}" deleted successfully`, 'success');
  setTimeout(() => {
    window.location.reload();
  }, 1000);
};

// Update operation
const handleUpdate = (node) => {
  showToast(`"${node.name}" renamed successfully`, 'success');
  
  // Update breadcrumb if this folder is in current path
  const index = currentPath.value.findIndex(f => f._id === node._id);
  if (index !== -1) {
    currentPath.value[index] = node;
  }
};

// Toast notification
const showToast = (message, type = 'success') => {
  toast.value = { show: true, message, type };
  setTimeout(() => {
    toast.value.show = false;
  }, 3000);
};
</script>

<style scoped>
.file-explorer {
  max-width: 42rem;
  margin: 2rem auto;
  background: white;
  border-radius: 0.75rem;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
  overflow: hidden;
}

.explorer-header {
  padding: 1rem 1.5rem;
  background: linear-gradient(to right, #f9fafb, #f3f4f6);
  border-bottom: 1px solid #e5e7eb;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 1rem;
}

.explorer-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: #1f2937;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

/* Toast animation */
.fixed {
  animation: slideIn 0.3s ease-out;
}

@keyframes slideIn {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}
</style>