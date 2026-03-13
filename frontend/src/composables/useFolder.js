/**
 * useFolder Composable
 * Manages folder state and lazy loading logic
 */

import { ref } from 'vue';
import { getChildren } from '../services/api';

export function useFolder() {
  const children = ref([]);
  const isLoading = ref(false);
  const error = ref(null);
  const loadedFolders = ref(new Set()); // Track which folders have been loaded

  /**
   * Fetch children for a given parent ID
   * Implements lazy loading - only fetches if not previously loaded
   */
  const fetchChildren = async (parentId, force = false) => {
    // Skip if already loaded and not forcing reload
    if (!force && loadedFolders.value.has(parentId)) {
      return children.value;
    }

    isLoading.value = true;
    error.value = null;

    try {
      const response = await getChildren(parentId);
      children.value = response.data;
      loadedFolders.value.add(parentId);
      return children.value;
    } catch (err) {
      error.value = err.message;
      console.error('Error fetching children:', err);
      return [];
    } finally {
      isLoading.value = false;
    }
  };

  /**
   * Clear cached children for a folder
   * Useful when creating/deleting items
   */
  const clearCache = (parentId) => {
    if (parentId) {
      loadedFolders.value.delete(parentId);
    } else {
      loadedFolders.value.clear();
    }
  };

  /**
   * Check if folder has been loaded
   */
  const isLoaded = (parentId) => {
    return loadedFolders.value.has(parentId);
  };

  return {
    children,
    isLoading,
    error,
    fetchChildren,
    clearCache,
    isLoaded
  };
}