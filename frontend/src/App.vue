<template>
  <div class="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
    <div class="container mx-auto px-4 py-8">
      <header class="mb-8 text-center">
        <h1 class="text-3xl font-bold text-gray-800 mb-2">
          📁 Recursive File Explorer
        </h1>
        <p class="text-gray-600">
          Built with Vue 3 + Node.js + MongoDB • Lazy Loading • Recursive Components
        </p>
      </header>
      
      <ExplorerView />
      
      <footer class="mt-8 text-center text-sm text-gray-500">
        <p>Click on folders to load their contents dynamically</p>
      </footer>
    </div>
  </div>
</template>

<script setup>
import ExplorerView from './views/ExplorerView.vue'
</script>