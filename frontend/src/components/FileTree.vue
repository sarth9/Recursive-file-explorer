<template>
  <div class="file-tree">
    <div v-if="isLoading && !rootNodes.length" class="p-4 text-center">
      <div class="loading-spinner mx-auto"></div>
      <p class="text-sm text-gray-500 mt-2">Loading file explorer...</p>
    </div>
    
    <div v-else-if="error" class="p-4 text-center text-red-500">
      <p>⚠️ {{ error }}</p>
      <button 
        @click="loadRootNodes" 
        class="mt-2 px-3 py-1 bg-blue-500 text-white rounded-md text-sm hover:bg-blue-600"
      >
        Retry
      </button>
    </div>
    
    <div v-else class="tree-container">
      <TreeNode
        v-for="node in rootNodes"
        :key="node._id"
        :node="node"
        :depth="0"
        @node-click="handleNodeClick"
        @create-folder="$emit('create-folder', $event)"
        @create-file="$emit('create-file', $event)"
        @delete="handleDelete"
        @update="handleUpdate"
        @refresh="loadRootNodes"
      />
      
      <div v-if="!rootNodes.length" class="empty-folder text-center py-8">
        <p class="text-gray-500">No files or folders found</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import TreeNode from './TreeNode.vue';
import { getRootNodes } from '../services/api';

const emit = defineEmits(['node-click', 'create-folder', 'create-file', 'delete', 'update']);

const rootNodes = ref([]);
const isLoading = ref(true);
const error = ref(null);

const loadRootNodes = async () => {
  isLoading.value = true;
  error.value = null;
  
  try {
    const response = await getRootNodes();
    rootNodes.value = response.data;
  } catch (err) {
    error.value = err.message;
  } finally {
    isLoading.value = false;
  }
};

const handleNodeClick = (node) => {
  emit('node-click', node);
};

const handleDelete = (node) => {
  emit('delete', node);
  loadRootNodes(); // Refresh root nodes
};

const handleUpdate = (node) => {
  emit('update', node);
  // Update the node in the local array
  const index = rootNodes.value.findIndex(n => n._id === node._id);
  if (index !== -1) {
    rootNodes.value[index] = node;
  }
};

onMounted(() => {
  loadRootNodes();
});
</script>