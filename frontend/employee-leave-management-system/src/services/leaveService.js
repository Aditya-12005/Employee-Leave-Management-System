import api from './api';

export const leaveService = {
  applyLeave: async (leaveData) => {
    const response = await api.post('/leaves', leaveData);
    return response.data;
  },

  getMyLeaves: async (page = 0, size = 10, status, type) => {
    let url = `/leaves?page=${page}&size=${size}`;
    if (status) url += `&status=${status}`;
    if (type) url += `&type=${type}`;
    const response = await api.get(url);
    return response.data;
  },

  getLeaveById: async (id) => {
    const response = await api.get(`/leaves/${id}`);
    return response.data;
  },

  updateLeave: async (id, leaveData) => {
    const response = await api.put(`/leaves/${id}`, leaveData);
    return response.data;
  },

  cancelLeave: async (id) => {
    const response = await api.delete(`/leaves/${id}`);
    return response.data;
  },

  getPendingLeaves: async (page = 0, size = 10, search) => {
    let url = `/leaves/pending?page=${page}&size=${size}`;
    if (search) url += `&search=${search}`;
    const response = await api.get(url);
    return response.data;
  },

  approveLeave: async (id, comments = '') => {
    const response = await api.put(`/leaves/${id}/approve`, { comments });
    return response.data;
  },

  rejectLeave: async (id, comments) => {
    const response = await api.put(`/leaves/${id}/reject`, { comments });
    return response.data;
  }
};
