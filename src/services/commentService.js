// src/services/commentService.js
import httpClient from "../configurations/httpClient";

const BASE = "http://localhost:8083"; // TestOrder service port

const commentService = {
  // Add comment
  addComment: (payload) => httpClient.post(`${BASE}/comments`, payload),

  // Modify comment
  modifyComment: (commentId, payload) => httpClient.put(`${BASE}/comments/${commentId}`, payload),

  // Delete comment
  deleteComment: (commentId, deletedBy) => httpClient.delete(`${BASE}/comments/${commentId}?deletedBy=${deletedBy}`),

  // Get comments by test result
  getByTestResult: (testResultId) => httpClient.get(`${BASE}/comments/test-result/${testResultId}`),

  // Get comments by test order
  getByTestOrder: (testOrderId) => httpClient.get(`${BASE}/comments/test-order/${testOrderId}`),
};

export default commentService;