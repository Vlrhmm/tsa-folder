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

    return response.data || response; // Handle different response structures
  },

  // Get a specific customization by ID
  getCustomization: async (id) => {
    const response = await apiClient.get(`/customizations/${id}`);
    return response.data || response;
  },

  // Create a new customization
  createCustomization: async (customizationData) => {
    // Check if we have images to upload
    const hasImages = customizationData.images && customizationData.images.length > 0;
    const files = hasImages ? customizationData.images.filter(img => img instanceof File) : [];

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

      response = await apiClient.post('/customizations', jsonData);
    }

    return response.data || response;
  },

  // Update an existing customization
  updateCustomization: async (id, customizationData) => {
    // Check if we have images to upload
    const hasImages = customizationData.images && customizationData.images.length > 0;
    const files = hasImages ? customizationData.images.filter(img => img instanceof File) : [];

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
        backendData.removed_image_ids.forEach((imageId, index) => {
          formData.append(`removed_image_ids[${index}]`, imageId);
        });
      }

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

      response = await apiClient.put(`/customizations/${id}`, jsonData);
    }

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

// Order service for managing customer orders
export const orderService = {
  // Get all orders for the current user (customer or tailor)
  getOrders: async (filters = {}) => {
    const queryParams = new URLSearchParams();
    if (filters.status) queryParams.append('status', filters.status);
    if (filters.from_date) queryParams.append('from_date', filters.from_date);
    if (filters.to_date) queryParams.append('to_date', filters.to_date);

    const endpoint = `/orders${queryParams.toString() ? '?' + queryParams.toString() : ''}`;
    const response = await apiClient.get(endpoint);

    return response.data || response;
  },

  // Get a specific order by ID
  getOrder: async (id) => {
    const response = await apiClient.get(`/orders/${id}`);
    return response.data || response;
  },

  // Create a new order (customer submits customization to tailor)
  createOrder: async (orderData) => {
    const backendData = {
      tailor_id: orderData.tailorId,
      customization_id: orderData.customizationId,
      notes: orderData.notes,
      due_date: orderData.dueDate
    };

    const response = await apiClient.post('/orders', backendData);
    return response.data || response;
  },

  // Update an existing order
  updateOrder: async (id, orderData) => {
    const backendData = {
      status: orderData.status,
      quoted_price: orderData.quotedPrice,
      agreed_price: orderData.agreedPrice,
      notes: orderData.notes,
      due_date: orderData.dueDate
    };

    const response = await apiClient.put(`/orders/${id}`, backendData);
    return response.data || response;
  },

  // Delete an order
  deleteOrder: async (id) => {
    return await apiClient.delete(`/orders/${id}`);
  },

  // Accept an order (tailor only)
  acceptOrder: async (id, acceptData) => {
    const backendData = {
      quoted_price: acceptData.quotedPrice,
      due_date: acceptData.dueDate,
      notes: acceptData.notes
    };

    const response = await apiClient.post(`/orders/${id}/accept`, backendData);
    return response.data || response;
  },

  // Reject an order (tailor only)
  rejectOrder: async (id, notes) => {
    const response = await apiClient.post(`/orders/${id}/reject`, { notes });
    return response.data || response;
  },

  // Approve quoted price (customer only)
  approvePrice: async (id) => {
    const response = await apiClient.post(`/orders/${id}/approve-price`);
    return response.data || response;
  }
};

// Tailor service for browsing and filtering tailors
export const tailorService = {
  // Get all tailors (users with user_type = 'tailor')
  getTailors: async (filters = {}) => {
    const queryParams = new URLSearchParams();

    // Add all filter parameters
    if (filters.search) queryParams.append('search', filters.search);
    if (filters.specialty) queryParams.append('specialty', filters.specialty);
    if (filters.min_rating) queryParams.append('min_rating', filters.min_rating);
    if (filters.location) queryParams.append('location', filters.location);
    if (filters.sort_by) queryParams.append('sort_by', filters.sort_by);
    if (filters.page) queryParams.append('page', filters.page);
    if (filters.per_page) queryParams.append('per_page', filters.per_page);

    const endpoint = `/tailors${queryParams.toString() ? '?' + queryParams.toString() : ''}`;
    const response = await apiClient.get(endpoint);

    return response.data || response;
  },

  // Get a specific tailor by ID
  getTailor: async (id) => {
    const response = await apiClient.get(`/tailors/${id}`);
    return response.data || response;
  }
};

// Customer service for tailor's customer management
export const customerService = {
  // Get all customers for the logged-in tailor
  getCustomers: async (filters = {}) => {
    const queryParams = new URLSearchParams();
    if (filters.search) queryParams.append('search', filters.search);

    const endpoint = `/customers${queryParams.toString() ? '?' + queryParams.toString() : ''}`;
    const response = await apiClient.get(endpoint);

    return response.data || response;
  },

  // Get a specific customer profile
  getCustomer: async (id) => {
    const response = await apiClient.get(`/customers/${id}`);
    return response.data || response;
  },

  // Get customer's order history
  getCustomerOrders: async (id, filters = {}) => {
    const queryParams = new URLSearchParams();
    if (filters.status) queryParams.append('status', filters.status);

    const endpoint = `/customers/${id}/orders${queryParams.toString() ? '?' + queryParams.toString() : ''}`;
    const response = await apiClient.get(endpoint);

    return response.data || response;
  },

  // Get customer notes
  getCustomerNotes: async (id) => {
    const response = await apiClient.get(`/customers/${id}/notes`);
    return response.data || response;
  },

  // Update customer notes
  updateCustomerNotes: async (id, notes) => {
    const response = await apiClient.put(`/customers/${id}/notes`, { notes });
    return response.data || response;
  }
};

// Supplier service for tailor's supplier management
export const supplierService = {
  // Get all suppliers for the logged-in tailor
  getSuppliers: async () => {
    const response = await apiClient.get('/suppliers');
    return response.suppliers || response.data || response;
  },

  // Get a specific supplier by ID
  getSupplier: async (id) => {
    const response = await apiClient.get(`/suppliers/${id}`);
    return response.supplier || response.data || response;
  },

  // Create a new supplier
  createSupplier: async (supplierData) => {
    const backendData = {
      name: supplierData.name,
      contact_person: supplierData.contactPerson,
      email: supplierData.email,
      phone: supplierData.phone,
      address: supplierData.address,
      website: supplierData.website,
      notes: supplierData.notes
    };

    const response = await apiClient.post('/suppliers', backendData);
    return response.supplier || response.data || response;
  },

  // Update an existing supplier
  updateSupplier: async (id, supplierData) => {
    const backendData = {
      name: supplierData.name,
      contact_person: supplierData.contactPerson,
      email: supplierData.email,
      phone: supplierData.phone,
      address: supplierData.address,
      website: supplierData.website,
      notes: supplierData.notes
    };

    const response = await apiClient.put(`/suppliers/${id}`, backendData);
    return response.supplier || response.data || response;
  },

  // Delete a supplier
  deleteSupplier: async (id) => {
    return await apiClient.delete(`/suppliers/${id}`);
  }
};

// Profile service for managing user profiles
export const profileService = {
  // Get current user's profile
  getProfile: async () => {
    const response = await apiClient.get('/profile');
    return response.user || response.data || response;
  },

  // Update profile information
  updateProfile: async (profileData) => {
    const backendData = {
      business_name: profileData.businessName,
      bio: profileData.bio,
      location: profileData.location,
      address: profileData.address,
      contact_phone: profileData.contactPhone,
      business_hours: profileData.businessHours,
      years_of_experience: profileData.yearsOfExperience,
      tags: profileData.tags
    };

    const response = await apiClient.put('/profile', backendData);
    return response.user || response.data || response;
  },

  // Upload profile image
  uploadProfileImage: async (file) => {
    const formData = new FormData();
    formData.append('profile_image', file);

    const response = await apiClient.request('/profile/profile-image', {
      method: 'POST',
      body: formData,
      headers: {
        ...apiClient.getAuthHeaders()
      }
    });

    return response;
  },

  // Upload portfolio image
  uploadPortfolioImage: async (file, title = null) => {
    const formData = new FormData();
    formData.append('image', file);
    if (title) {
      formData.append('title', title);
    }

    const response = await apiClient.request('/profile/portfolio', {
      method: 'POST',
      body: formData,
      headers: {
        ...apiClient.getAuthHeaders()
      }
    });

    return response;
  },

  // Delete portfolio image
  deletePortfolioImage: async (imageId) => {
    return await apiClient.delete(`/profile/portfolio/${imageId}`);
  },

  // Reorder portfolio images
  reorderPortfolioImages: async (images) => {
    const response = await apiClient.put('/profile/portfolio/reorder', { images });
    return response.portfolio_images || response.data || response;
  },

  // Update portfolio image title
  updatePortfolioImageTitle: async (imageId, title) => {
    const response = await apiClient.put(`/profile/portfolio/${imageId}/title`, { title });
    return response.portfolio_image || response.data || response;
  }
};

// Review service for managing reviews and ratings
export const reviewService = {
  // Get reviews for a specific tailor (public)
  getTailorReviews: async (tailorId, page = 1) => {
    const endpoint = `/tailors/${tailorId}/reviews?page=${page}`;
    const response = await apiClient.get(endpoint);
    return response;
  },

  // Get tailor's aggregated rating (public)
  getTailorRating: async (tailorId) => {
    const response = await apiClient.get(`/tailors/${tailorId}/rating`);
    return response;
  },

  // Get reviews for the authenticated user
  getMyReviews: async (type = 'given') => {
    // type can be 'given' (reviews I wrote) or 'received' (reviews I received as a tailor)
    const endpoint = `/reviews?type=${type}`;
    const response = await apiClient.get(endpoint);
    return response.data || response;
  },

  // Get a single review by ID
  getReview: async (reviewId) => {
    const response = await apiClient.get(`/reviews/${reviewId}`);
    return response;
  },

  // Create a review for an order
  createReview: async (orderId, reviewData) => {
    const backendData = {
      rating: reviewData.rating,
      review_text: reviewData.reviewText
    };

    const response = await apiClient.post(`/orders/${orderId}/reviews`, backendData);
    return response.review || response.data || response;
  },

  // Update an existing review
  updateReview: async (reviewId, reviewData) => {
    const backendData = {
      rating: reviewData.rating,
      review_text: reviewData.reviewText
    };

    const response = await apiClient.put(`/reviews/${reviewId}`, backendData);
    return response.review || response.data || response;
  },

  // Delete a review
  deleteReview: async (reviewId) => {
    return await apiClient.delete(`/reviews/${reviewId}`);
  }
};

// Export API client for other services
export default apiClient;