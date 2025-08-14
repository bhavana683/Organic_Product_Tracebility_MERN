
import axios from 'axios';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_BASE_URL || 'http://localhost:7000',
  timeout: 30000,
});
export const googleAuth=(code)=>api.get(`api/auth/google?code=${code}`);
const apiService = {
  // Text-based product search
  searchProducts: async (query, barcode) => {
    try {
      const response = await api.get('/api/products/search', {
        params: { query, barcode }
      });
      return response.data;
    } catch (error) {
      console.error('Search error:', error);
      throw error;
    }
  },

  // Image-based product search (local upload)
 searchByImage: async (imageFile) => {
    try {
      const formData = new FormData();
      formData.append('productImage', imageFile);
      
      const response = await api.post('/api/search-by-image', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      // Ensure response matches text search structure
      return response.data.products || [];
    } catch (error) {
      console.error('Image search error:', error);
      throw new Error(error.response?.data?.error || 'Image search failed');
    }
  },

  // Product verification
  verifyProduct: async (imageFile, barcode) => {
    try {
      const formData = new FormData();
      if (imageFile) formData.append('image', imageFile);
      if (barcode) formData.append('barcode', barcode);
      
      const response = await api.post('/api/products/verify', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      // Format verification result consistently
      const result = response.data;
      return {
        ...result,
        isOrganic: result.organicPercentage >= 75,
        sources: result.sources || ['Jaivik Bharat']
      };
    } catch (error) {
      console.error('Verification error:', error);
      throw error;
    }
  }
};

export default apiService;