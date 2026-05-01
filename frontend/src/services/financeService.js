import api, { unwrap } from './api';

export const financeService = {
  dashboard: () => api.get('/dashboard').then(unwrap),
  categories: () => api.get('/categories').then(unwrap),
  accountsByUser: (userId) => api.get(`/accounts/user/${userId}`).then(unwrap),
  createAccount: (payload) => api.post('/accounts', payload).then(unwrap),
  transactions: () => api.get('/transactions').then(unwrap),
  filterTransactions: (params) => api.get('/transactions/filter', { params }).then(unwrap),
  createTransaction: (payload) => api.post('/transactions', payload).then(unwrap),
  updateTransaction: (id, payload) => api.put(`/transactions/${id}`, payload).then(unwrap),
  deleteTransaction: (id) => api.delete(`/transactions/${id}`).then(unwrap),
  budgetsByUser: (userId) => api.get(`/budgets/user/${userId}`).then(unwrap),
  saveBudget: (payload) => api.post('/budgets', payload).then(unwrap),
  tags: () => api.get('/tags').then(unwrap),
  createTag: (payload) => api.post('/tags', payload).then(unwrap),
  mapTag: (payload) => api.post('/tags/map', payload).then(unwrap),
};
