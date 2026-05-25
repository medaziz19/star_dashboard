import axios from 'axios';
import toast from 'react-hot-toast';
import { API_BASE_URL } from '../config/env';
import { loadingStore } from '../state/loadingStore';
import { readToken } from './storage';

export const httpClient = axios.create({
  baseURL: API_BASE_URL,
});

httpClient.interceptors.request.use((config) => {
  loadingStore.start();
  const token = readToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

httpClient.interceptors.response.use(
  (response) => {
    loadingStore.stop();
    return response;
  },
  (error) => {
    loadingStore.stop();
    const message =
      error?.response?.data?.message ?? error?.message ?? 'Request failed';
    toast.error(Array.isArray(message) ? message.join(', ') : message);
    return Promise.reject(error);
  },
);
