import httpClient from "../configurations/httpClient";
import { API } from "../configurations/configuration";

const testOrderService = {
  getTestTypes: async () => {
    const response = await httpClient.get(`/test-types`);
    return response.data;
  },

  getTestOrdersByPatient: async (patientId) => {
    const response = await httpClient.get(`${API.TEST_ORDERS}/patients/${patientId}`);
    return response.data;
  },

  getTestOrdersByMedicalRecord: async (medicalRecordId) => {
    const response = await httpClient.get(`${API.TEST_ORDERS}/medical-records/${medicalRecordId}`);
    return response.data;
  },

  getTestOrderDetail: async (testOrderId) => {
    const response = await httpClient.get(`${API.TEST_ORDERS}/${testOrderId}`);
    return response.data;
  },

  createTestOrder: async (createRequest) => {
    const response = await httpClient.post(API.TEST_ORDERS, createRequest);
    return response.data;
  },

  startProgress: async (testOrderId) => {
    const response = await httpClient.put(`${API.TEST_ORDERS}/${testOrderId}/status/in-progress`);
    return response.data;
  },

  completeTestOrder: async (testOrderId) => {
    const response = await httpClient.put(`${API.TEST_ORDERS}/${testOrderId}/status/completed`);
    return response.data;
  },

  cancelTestOrder: async (testOrderId) => {
    const response = await httpClient.put(`${API.TEST_ORDERS}/${testOrderId}/status/cancelled`);
    return response.data;
  },

  // ✅ CHANGED to PUT to match Backend
  updatePriority: async (orderId, priority) => {
    const response = await httpClient.put(`${API.TEST_ORDERS}/${orderId}/priority?priority=${priority}`);
    return response.data;
  },

  printOrderPdf: async (testOrderId) => {
    try {
      const response = await httpClient.get(`${API.TEST_ORDERS}/${testOrderId}/export-pdf`, {
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Report_Order_${testOrderId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error downloading PDF:", error);
      throw error;
    }
  },

  addTestTypes: async (testOrderId, testTypeIds) => {
    const response = await httpClient.post(
      `${API.TEST_ORDERS}/${testOrderId}/items`,
      { testTypeIds }
    );
    return response.data;
  },

  removeTestType: async (testOrderId, itemId) => {
    const response = await httpClient.delete(`${API.TEST_ORDERS}/${testOrderId}/items/${itemId}`);
    return response.data;
  },

  deleteTestOrder: async (testOrderId) => {
    const response = await httpClient.delete(`${API.TEST_ORDERS}/${testOrderId}`);
    return response.data;
  },

  saveTestResult: async (testResultRequest) => {
    const response = await httpClient.post(`/test-results`, testResultRequest);
    return response.data;
  },

  addCommentToTestOrder: async (testOrderId, commentRequest) => {
    const response = await httpClient.post(
      `${API.TEST_ORDERS}/${testOrderId}/comments`,
      commentRequest
    );
    return response.data;
  },

  getCommentsForTestOrder: async (testOrderId) => {
    const response = await httpClient.get(`${API.TEST_ORDERS}/${testOrderId}/comments`);
    return response.data;
  },

    aiLearn: async (createRequest) => {
        const response = await httpClient.post(`${API.TEST_ORDERS}/ai/learn`, createRequest);
        return response.data;
    },

    aiReview: async (orderId) => {
        const response = await httpClient.post(`${API.TEST_ORDERS}/${orderId}/ai-review`);
        return response.data;
    },

    aiConfirm: async (orderId) => {
        const response = await httpClient.post(`${API.TEST_ORDERS}/${orderId}/ai-confirm`);
        return response.data;
    },

    getAiReview: async (orderId) => {
        const res = await httpClient.get(`${API.TEST_ORDERS}/${orderId}/ai-review`);
        return res.data;
    }
};

export default testOrderService;