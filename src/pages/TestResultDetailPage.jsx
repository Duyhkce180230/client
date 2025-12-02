import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Box, Card, CardContent, Typography, Table, TableHead, TableBody,
  TableRow, TableCell, Chip, Button, CircularProgress, Alert
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import testResultService from "../services/testResultService";

// Helper styles
const getFlagColor = (flag) => {
  if (flag === 'HIGH' || flag === 'CRITICAL') return 'error';
  if (flag === 'LOW') return 'warning';
  return 'success';
};

export default function TestResultDetailPage() {
  const { orderId } = useParams(); // Lấy orderId từ URL
  const navigate = useNavigate();

  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadResults();
  }, [orderId]);

  const loadResults = async () => {
    setLoading(true);
    try {
      const res = await testResultService.getTestResultsByOrderId(orderId);
      // Xử lý dữ liệu trả về: ApiResponse { success, message, data: [...] }
      const data = res.data || res || [];
      setResults(data);
      setError(null);
    } catch (err) {
      console.error("Error loading results:", err);
      setError("Unable to load test results. " + (err.response?.status === 404 ? "Order not found." : ""));
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Box p={5} display="flex" justifyContent="center"><CircularProgress /></Box>;

  return (
    <Box sx={{ p: 3, maxWidth: 1200, mx: "auto", mt: 8 }}>
      <Button
        startIcon={<ArrowBackIcon />}
        onClick={() => navigate(-1)}
        sx={{ mb: 2 }}
      >
        Back
      </Button>

      {error ? (
        <Alert severity="error">{error}</Alert>
      ) : (
        <Card elevation={3}>
          <CardContent>
            <Typography variant="h5" gutterBottom fontWeight="bold" color="primary">
              Test Results Report
            </Typography>
            <Typography variant="subtitle1" color="text.secondary" mb={3}>
              Order ID: #{orderId}
            </Typography>

            {results.length === 0 ? (
              <Alert severity="info">No results available for this order yet.</Alert>
            ) : (
              <Table>
                <TableHead sx={{ bgcolor: '#f5f5f5' }}>
                  <TableRow>
                    <TableCell><b>Test Name</b></TableCell>
                    <TableCell><b>Test Code</b></TableCell>
                    <TableCell><b>Result Value</b></TableCell>
                    <TableCell><b>Unit</b></TableCell>
                    <TableCell><b>Reference Range</b></TableCell>
                    <TableCell align="center"><b>Flag</b></TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {results.map((item) => (
                    <TableRow key={item.testResultId} hover>
                      <TableCell>{item.testName}</TableCell>
                      <TableCell><b>{item.testCode}</b></TableCell>
                      <TableCell sx={{ fontWeight: 'bold', fontSize: '1.1rem' }}>
                        {item.resultValue}
                      </TableCell>
                      <TableCell>{item.resultUnit}</TableCell>
                      <TableCell>{item.referenceRangeDisplay}</TableCell>
                      <TableCell align="center">
                        <Chip
                          label={item.flagStatus || "NORMAL"}
                          color={getFlagColor(item.flagStatus)}
                          size="small"
                          variant={item.flagStatus === 'NORMAL' ? 'outlined' : 'filled'}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      )}
    </Box>
  );
}