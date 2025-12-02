// src/services/medicalRecordService.js
import httpClient from "../configurations/httpClient";
import { API } from "../configurations/configuration";

const BASE = API.MEDICAL_RECORDS;

const medicalRecordService = {
  // ✅ Trả về trực tiếp phần data (không phải response)
  search: (params) =>
    httpClient.get(`${BASE}/search`, { params }).then((res) => res.data),

  list: (params) => httpClient.get(BASE, { params }),
  get: (id) => httpClient.get(`${BASE}/${id}`),
  create: (payload) => httpClient.post(BASE, payload),
  update: (id, payload) => httpClient.put(`${BASE}/${id}`, payload),
  remove: (id) => httpClient.delete(`${BASE}/${id}`),
  listByPatient: (patientId, params) =>
    httpClient.get(`${BASE}/patient/${patientId}`, { params }),
};

export default medicalRecordService;
