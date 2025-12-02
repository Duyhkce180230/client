import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, IconButton, Chip, Box, Button, Tooltip
} from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import testOrderService from '../../services/testOrderService';

export default function TestOrdersTable({ patientId }) {
  const [orders, setOrders] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    loadOrders();
  }, [patientId]);

  const loadOrders = async () => {
    try {
      const res = await testOrderService.getTestOrdersByPatient(patientId);
      setOrders(Array.isArray(res) ? res : (res.data || []));
    } catch (err) { console.error(err); }
  };

  const handleDelete = async (id) => {
    if(window.confirm("Delete this order?")) {
      try { await testOrderService.deleteTestOrder(id); loadOrders(); }
      catch (e) { alert("Failed to delete"); }
    }
  };

  return (
    <Box>
      <Box display="flex" justifyContent="flex-end" mb={2}>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => navigate(`/patients/${patientId}/test-orders/new`)}>
          Add Test Order
        </Button>
      </Box>
      <TableContainer component={Paper}>
        <Table>
          <TableHead sx={{ bgcolor: '#f5f5f5' }}>
            <TableRow>
              <TableCell><b>Code</b></TableCell>
              <TableCell><b>Status</b></TableCell>
              <TableCell><b>Priority</b></TableCell>
              <TableCell><b>Date</b></TableCell>
              <TableCell align="center"><b>Actions</b></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {orders.map((order) => (
              <TableRow key={order.testOrderId} hover>
                <TableCell>{order.orderNumber}</TableCell>
                <TableCell>
                  <Chip label={order.status} color={order.status === 'COMPLETED' ? 'success' : order.status === 'IN_PROGRESS' ? 'info' : 'warning'} size="small" />
                </TableCell>
                <TableCell>{order.priority}</TableCell>
                <TableCell>{new Date(order.createdAt).toLocaleDateString()}</TableCell>
                <TableCell align="center">
                  <Tooltip title="View Detail">
                    <IconButton color="primary" onClick={() => navigate(`/test-orders/${order.testOrderId}`)}>
                      <VisibilityIcon />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Delete">
                    <IconButton color="error" disabled={order.status !== 'PENDING'} onClick={() => handleDelete(order.testOrderId)}>
                      <DeleteIcon />
                    </IconButton>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}