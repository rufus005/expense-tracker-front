import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || 'https://expense-tracker-back-f3nw.onrender.com/api';

const api = axios.create({ baseURL: API_BASE });

// Auth
export const signup = (data: { email: string; password: string; name: string }) =>
  api.post('/signup', data);

export const login = (data: { email: string; password: string }) =>
  api.post('/login', data);

// Features
export const getFeatures = (email: string) =>
  api.get(`/features/${encodeURIComponent(email)}`);

export const addFeature = (data: { name: string; userEmail: string }) =>
  api.post('/features', data);

export const updateFeature = (id: string, data: { name: string }) =>
  api.put(`/features/${id}`, data);

export const deleteFeature = (id: string) =>
  api.delete(`/features/${id}`);

// Expenses
export const getExpenses = (email: string) =>
  api.get(`/expenses/${encodeURIComponent(email)}`);

export const addExpense = (data: {
  title: string;
  amount: number;
  category: string;
  date: string;
  userEmail: string;
}) => api.post('/expenses', data);

export const updateExpense = (id: string, data: Partial<{
  title: string;
  amount: number;
  category: string;
  date: string;
}>) => api.put(`/expenses/${id}`, data);

export const deleteExpense = (id: string) =>
  api.delete(`/expenses/${id}`);
