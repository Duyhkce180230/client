import httpClient from "../configurations/httpClient";

// Base path khớp với RequestMapping trong TestResultController
const PATH = "/test-results";

const testResultService = {
  /**
   * Lấy kết quả xét nghiệm theo Test Order ID
   * Backend: GET /test-results/test-orders/{testOrderId}
   */
  getTestResultsByOrderId: async (testOrderId) => {
    const response = await httpClient.get(`${PATH}/test-orders/${testOrderId}`);
    return response.data;
  },

  /**
   * Lưu hoặc cập nhật kết quả
   * Backend: POST /test-results
   */
  saveTestResult: async (payload) => {
    const response = await httpClient.post(`${PATH}`, payload);
    return response.data;
  },

  /**
   * Xác thực (Verify) kết quả
   * Backend: PUT /test-results/{id}/verify
   */
  verifyTestResult: async (id) => {
    const response = await httpClient.put(`${PATH}/${id}/verify`);
    return response.data;
  },

  /**
   * Lấy danh sách bệnh nhân có kết quả (cho trang thống kê)
   * Backend: GET /test-orders (Hoặc endpoint thống kê nếu có)
   * Tạm thời dùng lại API search test order nếu backend chưa có API riêng
   */
  listPatients: async (params) => {
    // Lưu ý: Cần đảm bảo backend có endpoint này, hoặc dùng endpoint search của TestOrder
    const response = await httpClient.get(`/test-orders`, { params });
    return response.data;
  }
};

export default testResultService;