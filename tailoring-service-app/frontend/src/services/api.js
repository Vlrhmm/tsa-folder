// API configuration - use environment variable or fallback to local development
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';

// API client class for handling HTTP requests
class ApiClient {
  constructor(baseURL = API_BASE_URL) {
    this.baseURL = baseURL;
  }

  // Get authorization headers if token exists
  getAuthHeaders() {
    const token = localStorage.getItem('auth_token');
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  // Generic request method
  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    
    const config = {
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        ...this.getAuthHeaders(),
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || data.message || 'An error occurred');
      }

      return data;
    } catch (error) {
      console.error('API Request Error:', error);
      throw error;
    }
  }

  // GET request
  async get(endpoint, options = {}) {
    return this.request(endpoint, {
      method: 'GET',
      ...options,
    });
  }

  // POST request
  async post(endpoint, data, options = {}) {
    return this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
      ...options,
    });
  }

  // PUT request
  async put(endpoint, data, options = {}) {
    return this.request(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data),
      ...options,
    });
  }

  // DELETE request
  async delete(endpoint, options = {}) {
    return this.request(endpoint, {
      method: 'DELETE',
      ...options,
    });
  }
}

// Create API client instance
const apiClient = new ApiClient();

// Authentication service that replaces mockAuth.js
export const authService = {
  // Login user
  login: async (email, password) => {
    const response = await apiClient.post('/auth/login', { email, password });
    
    // Store token in localStorage
    if (response.token) {
      localStorage.setItem('auth_token', response.token);
    }

    return response.user;
  },

  // Register new user
  register: async (userData) => {
    const response = await apiClient.post('/auth/register', {
      name: userData.name,
      email: userData.email,
      password: userData.password,
      password_confirmation: userData.password, // Laravel requires password confirmation
      user_type: userData.userType, // Convert from camelCase to snake_case
    });

    // Store token in localStorage
    if (response.token) {
      localStorage.setItem('auth_token', response.token);
    }

    return response.user;
  },

  // Logout user
  logout: async () => {
    try {
      await apiClient.post('/auth/logout');
    } catch (error) {
      // Even if API logout fails, we should clear local storage
      console.warn('API logout failed:', error);
    } finally {
      localStorage.removeItem('auth_token');
    }
  },

  // Get current user from API
  getCurrentUser: async () => {
    const token = localStorage.getItem('auth_token');
    if (!token) return null;

    try {
      const response = await apiClient.get('/auth/me');
      return response.user;
    } catch (error) {
      // Token might be expired or invalid, remove it
      localStorage.removeItem('auth_token');
      return null;
    }
  },

  // Get current user from localStorage (synchronous, for initial app load)
  getCurrentUserSync: () => {
    const token = localStorage.getItem('auth_token');
    return token ? { isAuthenticated: true } : null;
  },

  // Refresh JWT token
  refreshToken: async () => {
    try {
      const response = await apiClient.post('/auth/refresh');
      if (response.token) {
        localStorage.setItem('auth_token', response.token);
      }
      return response;
    } catch (error) {
      localStorage.removeItem('auth_token');
      throw error;
    }
  },

  // Check if user has valid token
  isAuthenticated: () => {
    return !!localStorage.getItem('auth_token');
  }
};

// Customization service for managing custom designs
export const customizationService = {
  // Get all customizations for the current user
  getCustomizations: async (filters = {}) => {
    const queryParams = new URLSearchParams();
    if (filters.status) queryParams.append('status', filters.status);
    if (filters.outfit_type) queryParams.append('outfit_type', filters.outfit_type);
    
    const endpoint = `/customizations${queryParams.toString() ? '?' + queryParams.toString() : ''}`;
    const response = await apiClient.get(endpoint);
    console.log('customizations data: ', response.data);
    
    return response.data || response; // Handle different response structures
  },

  // Get a specific customization by ID
  getCustomization: async (id) => {
    const response = await apiClient.get(`/customizations/${id}`);
    return response.data || response;
  },

  // Create a new customization
  createCustomization: async (customizationData) => {
    console.log('🚀 [CREATE CUSTOMIZATION] Frontend data received:', customizationData);

    // Check if we have images to upload
    const hasImages = customizationData.images && customizationData.images.length > 0;
    const files = hasImages ? customizationData.images.filter(img => img instanceof File) : [];

    console.log('📷 [CREATE CUSTOMIZATION] Images analysis:', {
      hasImages,
      totalImages: customizationData.images?.length || 0,
      filesForUpload: files.length,
      imageDetails: customizationData.images?.map(img => ({
        name: img.name,
        size: img.size,
        type: img.type,
        isFile: img instanceof File
      })) || []
    });

    // Transform frontend data to backend format
    const backendData = {
      name: customizationData.name,
      outfit_type: customizationData.outfitType,
      status: 'draft',
      sleeves: customizationData.sleeves,
      neckline: customizationData.neckline,
      corset: customizationData.corset,
      color: customizationData.color,
      measurements: JSON.stringify(customizationData.measurements),
      fabric_data: JSON.stringify({
        type: customizationData.fabricType,
        custom_fabric_id: customizationData.customFabricId || null
      }),
      notes: customizationData.notes
    };

    console.log('📤 [CREATE CUSTOMIZATION] Backend data being sent:', backendData);

    let response;

    if (files.length > 0) {
      // Send as multipart/form-data with files
      const formData = new FormData();

      // Add all the customization data
      Object.keys(backendData).forEach(key => {
        if (backendData[key] !== null && backendData[key] !== undefined) {
          formData.append(key, backendData[key]);
        }
      });

      // Add inspiration images
      files.forEach((image, index) => {
        formData.append(`inspiration_images[${index}]`, image);
      });

      console.log('📤 [CREATE CUSTOMIZATION] Sending as FormData with files');

      response = await apiClient.request('/customizations', {
        method: 'POST',
        body: formData,
        headers: {
          // Don't set Content-Type for FormData, let browser set it
          ...apiClient.getAuthHeaders()
        }
      });
    } else {
      // Send as JSON (no files)
      const jsonData = {
        ...backendData,
        measurements: customizationData.measurements,
        fabric_data: {
          type: customizationData.fabricType,
          custom_fabric_id: customizationData.customFabricId || null
        }
      };

      console.log('📤 [CREATE CUSTOMIZATION] Sending as JSON (no files)');
      response = await apiClient.post('/customizations', jsonData);
    }

    console.log('✅ [CREATE CUSTOMIZATION] Response received:', response);
    return response.data || response;
  },

  // Update an existing customization
  updateCustomization: async (id, customizationData) => {
    console.log(`🔄 [UPDATE CUSTOMIZATION ${id}] Frontend data received:`, customizationData);
    console.log(`🗑️ [UPDATE CUSTOMIZATION ${id}] Removed image IDs specifically:`, customizationData.removedImageIds);
    console.log(`🗑️ [UPDATE CUSTOMIZATION ${id}] Type check - removedImageIds:`, typeof customizationData.removedImageIds, Array.isArray(customizationData.removedImageIds));
    console.log(`🗑️ [UPDATE CUSTOMIZATION ${id}] Length check:`, customizationData.removedImageIds?.length);

    // Check if we have images to upload
    const hasImages = customizationData.images && customizationData.images.length > 0;
    const files = hasImages ? customizationData.images.filter(img => img instanceof File) : [];

    console.log(`📷 [UPDATE CUSTOMIZATION ${id}] Images analysis:`, {
      hasImages,
      totalImages: customizationData.images?.length || 0,
      filesForUpload: files.length,
      removedImageIds: customizationData.removedImageIds || [],
      imageDetails: customizationData.images?.map(img => ({
        name: img.name,
        size: img.size,
        type: img.type,
        isFile: img instanceof File
      })) || []
    });

    // Transform frontend data to backend format
    const backendData = {
      name: customizationData.name,
      outfit_type: customizationData.outfitType,
      status: customizationData.status || 'draft',
      sleeves: customizationData.sleeves,
      neckline: customizationData.neckline,
      corset: customizationData.corset,
      color: customizationData.color,
      measurements: JSON.stringify(customizationData.measurements),
      fabric_data: JSON.stringify({
        type: customizationData.fabricType,
        custom_fabric_id: customizationData.customFabricId || null
      }),
      notes: customizationData.notes,
      // Add removed image IDs for server-side cleanup
      removed_image_ids: customizationData.removedImageIds || []
    };

    console.log(`🔍 [UPDATE CUSTOMIZATION ${id}] Before assignment - customizationData.removedImageIds:`, customizationData.removedImageIds);
    console.log(`🔍 [UPDATE CUSTOMIZATION ${id}] After assignment - backendData.removed_image_ids:`, backendData.removed_image_ids);

    console.log(`📤 [UPDATE CUSTOMIZATION ${id}] Backend data being sent:`, backendData);
    console.log(`🗑️ [UPDATE CUSTOMIZATION ${id}] Backend removed_image_ids specifically:`, backendData.removed_image_ids);

    let response;

    if (files.length > 0) {
      // Send as multipart/form-data with files
      const formData = new FormData();

      // Add method spoofing for Laravel to handle PUT with files
      formData.append('_method', 'PUT');

      // Add all the customization data (except arrays which need special handling)
      Object.keys(backendData).forEach(key => {
        if (key === 'removed_image_ids') {
          // Skip removed_image_ids - handle separately to avoid string conversion
          return;
        }
        if (backendData[key] !== null && backendData[key] !== undefined) {
          formData.append(key, backendData[key]);
        }
      });

      // Add inspiration images
      files.forEach((image, index) => {
        formData.append(`inspiration_images[${index}]`, image);
      });

      // Add removed image IDs as array (proper FormData array format)
      if (backendData.removed_image_ids && backendData.removed_image_ids.length > 0) {
        console.log(`🗑️ [UPDATE CUSTOMIZATION ${id}] Adding ${backendData.removed_image_ids.length} removed image IDs to FormData:`, backendData.removed_image_ids);
        backendData.removed_image_ids.forEach((imageId, index) => {
          console.log(`🗑️ [UPDATE CUSTOMIZATION ${id}] Adding to FormData: removed_image_ids[${index}] = ${imageId}`);
          formData.append(`removed_image_ids[${index}]`, imageId);
        });
      } else {
        console.log(`🗑️ [UPDATE CUSTOMIZATION ${id}] No removed image IDs to add to FormData`);
      }

      console.log(`📤 [UPDATE CUSTOMIZATION ${id}] Sending as FormData with files using method spoofing`);

      response = await apiClient.request(`/customizations/${id}`, {
        method: 'POST', // Use POST with method spoofing instead of PUT
        body: formData,
        headers: {
          // Don't set Content-Type for FormData, let browser set it
          ...apiClient.getAuthHeaders()
        }
      });
    } else {
      // Send as JSON (no files)
      const jsonData = {
        ...backendData,
        measurements: customizationData.measurements,
        fabric_data: {
          type: customizationData.fabricType,
          custom_fabric_id: customizationData.customFabricId || null
        },
        removed_image_ids: customizationData.removedImageIds || []
      };

      console.log(`📤 [UPDATE CUSTOMIZATION ${id}] Sending as JSON (no files)`);
      console.log(`🗑️ [UPDATE CUSTOMIZATION ${id}] JSON removed_image_ids:`, jsonData.removed_image_ids);
      response = await apiClient.put(`/customizations/${id}`, jsonData);
    }

    console.log(`✅ [UPDATE CUSTOMIZATION ${id}] Response received:`, response);
    return response.data || response;
  },

  // Delete a customization
  deleteCustomization: async (id) => {
    return await apiClient.delete(`/customizations/${id}`);
  },

  // Upload images for a customization
  uploadCustomizationImages: async (id, images) => {
    const formData = new FormData();
    images.forEach((image, index) => {
      formData.append(`images[${index}]`, image);
    });

    const response = await apiClient.request(`/customizations/${id}/images`, {
      method: 'POST',
      body: formData,
      headers: {
        // Don't set Content-Type for FormData, let browser set it
        ...apiClient.getAuthHeaders()
      }
    });
    
    return response.data || response;
  },

  // Delete a customization image
  deleteCustomizationImage: async (customizationId, imageId) => {
    return await apiClient.delete(`/customizations/${customizationId}/images/${imageId}`);
  }
};

// Utility functions for data transformation
export const transformBackendCustomization = (backendCustomization) => {
  return {
    id: backendCustomization.id,
    name: backendCustomization.name,
    outfitType: backendCustomization.outfit_type,
    status: backendCustomization.status,
    createdDate: new Date(backendCustomization.created_at).toISOString().split('T')[0],
    lastModified: new Date(backendCustomization.updated_at).toISOString().split('T')[0],
    configuration: {
      outfitType: backendCustomization.outfit_type,
      sleeves: backendCustomization.sleeves,
      neckline: backendCustomization.neckline,
      corset: backendCustomization.corset,
      color: backendCustomization.color,
      measurements: backendCustomization.measurements,
      fabricType: backendCustomization.fabric_data?.type || 'silk',
      notes: backendCustomization.notes
    },
    images: backendCustomization.images || []
  };
};

export const transformFrontendCustomization = (frontendCustomization) => {
  const transformed = {
    name: frontendCustomization.name,
    outfitType: frontendCustomization.outfitType || frontendCustomization.configuration?.outfitType,
    sleeves: frontendCustomization.sleeves || frontendCustomization.configuration?.sleeves,
    neckline: frontendCustomization.neckline || frontendCustomization.configuration?.neckline,
    corset: frontendCustomization.corset || frontendCustomization.configuration?.corset,
    color: frontendCustomization.color || frontendCustomization.configuration?.color,
    measurements: frontendCustomization.measurements || frontendCustomization.configuration?.measurements,
    fabricType: frontendCustomization.fabricType || frontendCustomization.configuration?.fabricType,
    notes: frontendCustomization.notes || frontendCustomization.configuration?.notes,
    status: frontendCustomization.status || 'draft'
  };

  // Add images if they exist
  if (frontendCustomization.images) {
    transformed.images = frontendCustomization.images;
  } else if (frontendCustomization.customUploads?.inspiration) {
    // Handle the case where images come from customUploads
    transformed.images = frontendCustomization.customUploads.inspiration;
  }

  // Add removed image IDs if they exist
  if (frontendCustomization.removedImageIds) {
    transformed.removedImageIds = frontendCustomization.removedImageIds;
  }

  return transformed;
};

// Export API client for other services
export default apiClient;