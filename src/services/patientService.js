import httpClient from "../configurations/httpClient";
import { API } from "../configurations/configuration";

const patientService = {
  /**
   * Get patient by ID
   */
  getPatient: async (patientId) => {
    const response = await httpClient.get(`${API.PATIENTS}/${patientId}`);
    return response.data;
  },

  // ✅ BACKWARD COMPATIBILITY: Alias for old code
  get: async (patientId) => {
    const response = await httpClient.get(`${API.PATIENTS}/${patientId}`);
    return response.data;
  },

  /**
   * Create new patient
   */
  create: async (patientData) => {
    const response = await httpClient.post(API.PATIENTS, patientData);
    return response.data;
  },

  /**
   * Update existing patient
   */
  update: async (patientId, patientData) => {
    const response = await httpClient.put(`${API.PATIENTS}/${patientId}`, patientData);
    return response.data;
  },

  /**
   * Delete patient
   */
  delete: async (patientId) => {
    const response = await httpClient.delete(`${API.PATIENTS}/${patientId}`);
    return response.data;
  },

  /**
   * Get patient medical record by ID
   * Note: Assuming medical records are under /patient/medical-records in Gateway logic
   */
  getMedicalRecord: async (medicalRecordId) => {
    const response = await httpClient.get(`${API.MEDICAL_RECORDS}/${medicalRecordId}`);
    return response.data;
  },

  /**
   * Get latest medical record for patient
   */
  getLatestMedicalRecord: async (patientId) => {
    // API endpoint: /patient/patients/{id}/medical-records/latest
    const response = await httpClient.get(`${API.PATIENTS}/${patientId}/medical-records/latest`);
    return response.data;
  },

  /**
   * Get all medical records for patient
   */
  getMedicalRecordsByPatient: async (patientId) => {
    const response = await httpClient.get(`${API.PATIENTS}/${patientId}/medical-records`);
    return response.data;
  },

  /**
   * Create medical record for patient
   */
  createMedicalRecord: async (patientId, medicalRecordData) => {
    const response = await httpClient.post(`${API.PATIENTS}/${patientId}/medical-records`, medicalRecordData);
    return response.data;
  },

  /**
   * Update medical record
   */
  updateMedicalRecord: async (medicalRecordId, medicalRecordData) => {
    const response = await httpClient.put(`${API.MEDICAL_RECORDS}/${medicalRecordId}`, medicalRecordData);
    return response.data;
  },

  /**
   * Search patients
   */
  searchPatients: async (keyword) => {
    const response = await httpClient.get(`${API.PATIENT_SEARCH}`, {
      params: { keyword }
    });
    return response.data;
  },

  /**
   * Get all patients with pagination
   */
  getPatients: async (page = 0, size = 10) => {
    const response = await httpClient.get(API.PATIENTS, {
      params: { page, size }
    });
    return response.data;
  },

  // ✅ BACKWARD COMPATIBILITY
  list: async (page = 0, size = 1000) => {
    const response = await httpClient.get(API.PATIENTS, {
      params: { page, size }
    });
    return response.data;
  },

  /**
   * Restore deleted patient
   */
  restore: async (patientId) => {
    const response = await httpClient.put(`${API.PATIENTS}/restore/${patientId}`);
    return response.data;
  },

  /**
   * Get deleted patients
   */
  getDeletedPatients: async () => {
    const response = await httpClient.get(`${API.PATIENTS}/deleted`);
    return response.data;
  }
};

export default patientService;