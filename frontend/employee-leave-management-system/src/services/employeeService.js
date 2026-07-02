import api from './api';

export const employeeService = {
  getDashboardStats: async () => {
    const response = await api.get('/employees/dashboard');
    return response.data;
  },
  
  getEmployees: async (page = 0, size = 10, search) => {
    let url = `/employees?page=${page}&size=${size}`;
    if (search) url += `&search=${search}`;
    const response = await api.get(url);
    return response.data;
  },

  getEmployeeById: async (id) => {
    const response = await api.get(`/employees/${id}`);
    return response.data;
  },

  getEmployeeLeaves: async (id, page = 0, size = 10) => {
    const response = await api.get(`/employees/${id}/leaves?page=${page}&size=${size}`);
    return response.data;
  }
};
