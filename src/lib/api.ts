import axios from 'axios';
import type { ApiResponse } from '@/types';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || '';

// Create axios instance
const apiClient = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

// Borrowers API
export const borrowersApi = {
  getAll: async (params?: { status?: string; minDaysOverdue?: number; maxDaysOverdue?: number }) => {
    const query = new URLSearchParams(params as any).toString();
    const { data } = await apiClient.get<ApiResponse>(`/api/borrowers?${query}`);
    return data;
  },

  getById: async (id: string) => {
    const { data } = await apiClient.get<ApiResponse>(`/api/borrowers/${id}`);
    return data;
  },

  create: async (borrowerData: any) => {
    const { data } = await apiClient.post<ApiResponse>('/api/borrowers', borrowerData);
    return data;
  },

  update: async (id: string, updates: any) => {
    const { data } = await apiClient.patch<ApiResponse>(`/api/borrowers/${id}`, updates);
    return data;
  },

  uploadCSV: async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    const { data } = await apiClient.post<ApiResponse>('/api/borrowers/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return data;
  },
};

// Campaigns API
export const campaignsApi = {
  getAll: async (params?: { status?: string }) => {
    const query = new URLSearchParams(params as any).toString();
    const { data } = await apiClient.get<ApiResponse>(`/api/campaigns?${query}`);
    return data;
  },

  getById: async (id: string) => {
    const { data } = await apiClient.get<ApiResponse>(`/api/campaigns/${id}`);
    return data;
  },

  create: async (campaignData: any) => {
    const { data } = await apiClient.post<ApiResponse>('/api/campaigns', campaignData);
    return data;
  },

  update: async (id: string, updates: any) => {
    const { data } = await apiClient.patch<ApiResponse>(`/api/campaigns/${id}`, updates);
    return data;
  },

  run: async (id: string) => {
    const { data } = await apiClient.post<ApiResponse>(`/api/campaigns/${id}/run`);
    return data;
  },
};

// Messages API
export const messagesApi = {
  getAll: async (params?: { borrowerId?: string; campaignId?: string }) => {
    const query = new URLSearchParams(params as any).toString();
    const { data } = await apiClient.get<ApiResponse>(`/api/messages?${query}`);
    return data;
  },

  sendIncoming: async (borrowerId: string, message: string, channel?: string) => {
    const { data } = await apiClient.post<ApiResponse>('/api/messages/incoming', {
      borrowerId,
      message,
      channel,
    });
    return data;
  },
};

// Stats API
export const statsApi = {
  getDashboard: async () => {
    const { data } = await apiClient.get<ApiResponse>('/api/stats');
    return data;
  },
};

export default apiClient;
