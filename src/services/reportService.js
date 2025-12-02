// src/services/reportService.js
import httpClient from "../configurations/httpClient";

const BASE = "http://localhost:8083";

const reportService = {
  // Export to Excel
  exportExcel: async (payload) => {
    try {
      const response = await httpClient.post(`${BASE}/reports/export-excel`, payload);
      console.log("Export Excel Response:", response.data);
      return response;
    } catch (error) {
      console.error("Export Excel error:", error.response || error);
      throw error;
    }
  },

  // Print to PDF
  printPdf: async (payload) => {
    try {
      const response = await httpClient.post(`${BASE}/reports/print-test-results`, payload);
      console.log("Print PDF Response:", response.data);
      return response;
    } catch (error) {
      console.error("Print PDF error:", error.response || error);
      throw error;
    }
  },

  // Download file
  downloadFile: async (fileName) => {
    try {
      const response = await httpClient.get(`${BASE}/reports/download/${fileName}`, {
        responseType: 'blob'
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
                link.setAttribute('download', fileName);
                document.body.appendChild(link);
                link.click();
                link.remove();
                window.URL.revokeObjectURL(url);
                } catch (error) {
                console.error("Download file error:", error.response || error);
                throw error;
                }
                }
                };
                export default reportService;
