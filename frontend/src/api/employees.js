import api from './axios';

const base = '/api/v1/emp';

export const getEmployees = () => api.get(`${base}/employees`);

export const searchEmployees = (params) =>
  api.get(`${base}/employees/search`, { params });

export const getEmployee = (id) => api.get(`${base}/employees/${id}`);

export const createEmployee = (formData) =>
  api.post(`${base}/employees`, formData);

export const updateEmployee = (id, formData) =>
  api.put(`${base}/employees/${id}`, formData);

export const deleteEmployee = (id) =>
  api.delete(`${base}/employees`, { params: { eid: id } });
