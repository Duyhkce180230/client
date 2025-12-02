import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Box, Card, CardContent, Typography, Grid, Chip, Button, Table, TableHead,
  TableBody, TableRow, TableCell, TextField, IconButton, Dialog, DialogTitle,
  DialogContent, DialogActions, Checkbox, FormControlLabel, CircularProgress,
  Snackbar, Alert, Divider, List, ListItem, ListItemText, DialogContentText
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import EditIcon from "@mui/icons-material/Edit";
import SaveIcon from "@mui/icons-material/Save";
import CancelIcon from "@mui/icons-material/Cancel";
import PrintIcon from "@mui/icons-material/Print";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";

import testOrderService from "../../services/testOrderService";
import commentService from "../../services/commentService"; // Service này cần gọi đúng endpoint của comment

const getStatusColor = (status) => {
  if (status === 'COMPLETED') return 'success';
  if (status === 'IN_PROGRESS') return 'info';
  if (status === 'CANCELLED') return 'error';
  return 'warning';
};

const getFlagColor = (flag) => {
  if (flag === 'HIGH' || flag === 'CRITICAL') return 'error';
  if (flag === 'LOW') return 'warning';
  return 'success';
};

export default function TestOrderDetailPage() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  // States
  const [openManageDialog, setOpenManageDialog] = useState(false);
  const [allTestTypes, setAllTestTypes] = useState([]);
  const [selectedTestCodes, setSelectedTestCodes] = useState([]);
  const [editingCell, setEditingCell] = useState(null);
  const [editValue, setEditValue] = useState("");

  // Notification & Dialog
  const [snack, setSnack] = useState({ open: false, msg: "", type: "success" });
  const [openConfirm, setOpenConfirm] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null);
  const [confirmText, setConfirmText] = useState("");

  // Comment States
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editCommentText, setEditCommentText] = useState("");

  useEffect(() => { loadOrder(); }, [orderId]);

  const showSnack = (msg, type="success") => setSnack({ open: true, msg, type });

  const loadOrder = async () => {
    try {
      const res = await testOrderService.getTestOrderDetail(orderId);
      const data = res.data || res;
      setOrder(data);
      if (data.status === 'COMPLETED') {
          loadComments(data.testOrderId);
      }
    } catch (e) { showSnack("Load order failed", "error"); }
    finally { setLoading(false); }
  };

  const loadComments = async (id) => {
      try {
          // Gọi qua testOrderService để đảm bảo endpoint chính xác (API Gateway)
          const res = await testOrderService.getCommentsForTestOrder(id);
          setComments(res.data?.data || res.data || []); // Xử lý các dạng response khác nhau
      } catch (e) {}
  };

  // Helper Confirm Dialog
  const openConfirmation = (text, action) => {
      setConfirmText(text);
      setConfirmAction(() => action);
      setOpenConfirm(true);
  };

  const onConfirm = async () => {
      if(confirmAction) await confirmAction();
      setOpenConfirm(false);
  }

  // 1. COMPLETE ORDER
  const handleConfirmComplete = async () => {
    const incomplete = order.items.filter(i => !i.result || i.result.resultValue === null);
    if (incomplete.length > 0) {
        showSnack("Please enter all test results before completing!", "error");
        return;
    }

    openConfirmation("Are you sure you want to COMPLETE this order? This action cannot be undone.", async () => {
        try {
            await testOrderService.completeTestOrder(orderId);
            showSnack("Order completed successfully!", "success");
            loadOrder(); // Reload to show comments section
        } catch (e) {
            showSnack(e.response?.data?.message || "Failed to complete order", "error");
        }
    });
  };

  // 2. PRINT PDF
  const handlePrintPdf = async () => {
      try {
          await testOrderService.printOrderPdf(orderId);
      } catch(e) {
          showSnack("Error downloading PDF report", "error");
      }
  };

  // 3. START PROGRESS
  const handleStartProgress = async () => {
    openConfirmation("Start processing this order? Status will change to IN_PROGRESS.", async () => {
        try {
            await testOrderService.startProgress(orderId);
            showSnack("Order started successfully");
            loadOrder();
        } catch (e) { showSnack("Failed to start order", "error"); }
    });
  };

  // 4. SAVE RESULT
  const saveResult = async (itemId) => {
    if (!editValue) return;
    try {
      await testOrderService.saveTestResult({ testOrderItemId: itemId, resultValue: parseFloat(editValue) });
      setEditingCell(null);
      showSnack("Result saved");
      loadOrder();
    } catch (e) { showSnack("Invalid result value", "error"); }
  };

  // 5. COMMENT CRUD (Chỉ hiện khi Completed)
  const handleAddComment = async () => {
      if(!newComment.trim()) return;
      try {
          // Gọi service thêm comment
          await testOrderService.addCommentToTestOrder(orderId, {
              commentText: newComment,
              commentType: 'CLINICAL'
          });
          setNewComment("");
          await loadComments(orderId); // Quan trọng: Tải lại list comment sau khi thêm
          showSnack("Comment added successfully");
      } catch(e) {
          console.error(e);
          showSnack("Failed to add comment", "error");
      }
  };

  const handleDeleteComment = async (commentId) => {
      openConfirmation("Delete this comment?", async () => {
        try {
            await commentService.deleteComment(commentId, "current_user");
            loadComments(orderId);
            showSnack("Comment deleted");
        } catch(e) { showSnack("Failed to delete comment", "error"); }
      });
  };

  const handleUpdateComment = async (commentId) => {
      try {
          await commentService.modifyComment(commentId, { commentText: editCommentText, commentType: 'CLINICAL' });
          setEditingCommentId(null);
          loadComments(orderId);
          showSnack("Comment updated");
      } catch(e) { showSnack("Failed to update comment", "error"); }
  }

  // Manage Test Items Logic
  const handleOpenManageItems = async () => {
    try {
      const res = await testOrderService.getTestTypes();
      setAllTestTypes(res.data || []);
      setSelectedTestCodes(order.items.map(item => item.testCode));
      setOpenManageDialog(true);
    } catch (e) {}
  };
  const handleToggleTest = (code) => setSelectedTestCodes(p => p.includes(code) ? p.filter(c=>c!==code) : [...p, code]);
  const handleSaveManagedItems = async () => {
    const currentCodes = order.items.map(item => item.testCode);
    const codesToAdd = selectedTestCodes.filter(c => !currentCodes.includes(c));
    const codesToRemove = currentCodes.filter(c => !selectedTestCodes.includes(c));
    try {
      if (codesToAdd.length > 0) {
        const idsToAdd = codesToAdd.map(code => allTestTypes.find(t => t.testCode === code)?.testTypeId).filter(Boolean);
        if (idsToAdd.length > 0) await testOrderService.addTestTypes(orderId, idsToAdd);
      }
      if (codesToRemove.length > 0) {
        for (const code of codesToRemove) {
            const itemToDelete = order.items.find(i => i.testCode === code);
            if (itemToDelete) await testOrderService.removeTestType(orderId, itemToDelete.testOrderItemId);
        }
      }
      setOpenManageDialog(false); loadOrder();
    } catch (e) { showSnack("Error updating items", "error"); }
  };

  if (loading) return <Box p={5} display="flex" justifyContent="center"><CircularProgress /></Box>;
  if (!order) return <Box p={5}>Order not found</Box>;

  const isPending = order.status === 'PENDING';
  const isInProgress = order.status === 'IN_PROGRESS';
  const isCompleted = order.status === 'COMPLETED';

  return (
    <Box sx={{ p: 3, maxWidth: 1200, mx: "auto", mt: 8 }}>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" mb={3}>
        <Box display="flex" gap={2} alignItems="center">
          <Button startIcon={<ArrowBackIcon />} onClick={() => navigate(-1)}>BACK</Button>
          <Typography variant="h5">Order: {order.orderNumber}</Typography>
          <Chip label={order.status} color={getStatusColor(order.status)} />
        </Box>
        <Box display="flex" gap={1}>
          {isCompleted && <Button variant="outlined" startIcon={<PrintIcon/>} onClick={handlePrintPdf}>Print PDF</Button>}
          {isPending && <Button variant="contained" startIcon={<PlayArrowIcon/>} onClick={handleStartProgress}>START PROGRESS</Button>}
          {isInProgress && <Button variant="contained" color="success" startIcon={<CheckCircleIcon/>} onClick={handleConfirmComplete}>COMPLETE ORDER</Button>}
        </Box>
      </Box>

      {/* Patient Info */}
      <Card sx={{ mb: 3, boxShadow: 'none', border: '1px solid #e0e0e0' }}>
        <CardContent>
          <Grid container spacing={4}>
            <Grid item xs={3}><Typography variant="caption" color="text.secondary">Full Name</Typography><Typography variant="subtitle1" fontWeight="bold">{order.patientName}</Typography></Grid>
            <Grid item xs={3}><Typography variant="caption" color="text.secondary">DOB / Gender</Typography><Typography variant="subtitle1" fontWeight="bold">{order.patientDateOfBirth} / {order.patientGender}</Typography></Grid>
            <Grid item xs={3}><Typography variant="caption" color="text.secondary">Phone</Typography><Typography variant="subtitle1" fontWeight="bold">{order.patientPhone}</Typography></Grid>
            <Grid item xs={3}><Typography variant="caption" color="text.secondary">Req. Date</Typography><Typography variant="subtitle1" fontWeight="bold">{new Date(order.createdAt).toLocaleDateString()}</Typography></Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Test Items Table */}
      <Card sx={{ boxShadow: 'none', border: '1px solid #e0e0e0' }}>
        <CardContent sx={{ p: 0 }}>
          <Box p={2} display="flex" justifyContent="space-between" alignItems="center">
            <Typography variant="h6">Test Items</Typography>
            {isPending && <Button size="small" variant="outlined" startIcon={<AddIcon/>} onClick={handleOpenManageItems}>Manage Tests</Button>}
          </Box>

          <Table>
            <TableHead sx={{ bgcolor: '#f9fafb' }}>
              <TableRow>
                <TableCell width="10%"><b>Code</b></TableCell>
                <TableCell width="25%"><b>Name</b></TableCell>
                <TableCell width="20%"><b>Result</b></TableCell>
                <TableCell width="10%"><b>Unit</b></TableCell>
                <TableCell width="15%"><b>Range</b></TableCell>
                <TableCell width="10%" align="center"><b>Flag</b></TableCell>
                {isInProgress && <TableCell width="10%" align="center"><b>Action</b></TableCell>}
              </TableRow>
            </TableHead>
            <TableBody>
              {order.items.map((item) => (
                <TableRow key={item.testOrderItemId}>
                  <TableCell><b>{item.testCode}</b></TableCell>
                  <TableCell>{item.testName}</TableCell>
                  <TableCell>
                    {editingCell === item.testOrderItemId ? (
                      <Box display="flex" gap={1}>
                        <TextField size="small" autoFocus type="number" value={editValue} onChange={(e)=>setEditValue(e.target.value)} onKeyDown={(e)=>e.key==='Enter'&&saveResult(item.testOrderItemId)} sx={{ bgcolor: 'white' }} />
                        <IconButton size="small" color="primary" onClick={()=>saveResult(item.testOrderItemId)}><SaveIcon/></IconButton>
                        <IconButton size="small" color="error" onClick={()=>setEditingCell(null)}><CancelIcon/></IconButton>
                      </Box>
                    ) : (
                      <Box onClick={() => isInProgress && (setEditingCell(item.testOrderItemId), setEditValue(item.result?.resultValue||""))} sx={{ cursor: isInProgress?'pointer':'default', color: item.result?.resultValue ? 'inherit' : '#9e9e9e', p: 1, '&:hover': isInProgress ? { bgcolor: '#f5f5f5' } : {} }}>
                        {item.result?.resultValue ?? (isInProgress ? "Click to enter" : "-")}
                      </Box>
                    )}
                  </TableCell>
                  <TableCell>{item.result?.resultUnit || "-"}</TableCell>
                  <TableCell>{item.result?.referenceRangeDisplay || "-"}</TableCell>
                  <TableCell align="center">
                    {item.result && <Chip label={item.result.flagStatus||"NORMAL"} size="small" color={getFlagColor(item.result.flagStatus)} variant={item.result.flagStatus==='NORMAL'?'outlined':'filled'} />}
                  </TableCell>
                  {isInProgress && (
                    <TableCell align="center">
                        <IconButton size="small" onClick={() => {setEditingCell(item.testOrderItemId); setEditValue(item.result?.resultValue||"")}}><EditIcon fontSize="small"/></IconButton>
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* COMMENT SECTION - Chỉ hiện khi COMPLETED */}
      {isCompleted && (
        <Card sx={{ mt: 3, boxShadow: 'none', border: '1px solid #e0e0e0' }}>
            <CardContent>
                <Typography variant="h6" gutterBottom>Doctor's Comments / Conclusion</Typography>
                <Divider sx={{ mb: 2 }} />

                {/* List Comments */}
                <List>
                    {comments.map(c => (
                        <ListItem key={c.commentId} sx={{ bgcolor: '#f9f9f9', mb: 1, borderRadius: 1 }}
                            secondaryAction={
                                <Box>
                                    <IconButton edge="end" size="small" onClick={() => { setEditingCommentId(c.commentId); setEditCommentText(c.commentText); }}><EditIcon /></IconButton>
                                    <IconButton edge="end" size="small" color="error" onClick={() => handleDeleteComment(c.commentId)}><DeleteIcon /></IconButton>
                                </Box>
                            }
                        >
                            {editingCommentId === c.commentId ? (
                                <Box width="100%" pr={2} display="flex" gap={1}>
                                    <TextField fullWidth size="small" value={editCommentText} onChange={(e) => setEditCommentText(e.target.value)} />
                                    <Button size="small" variant="contained" onClick={() => handleUpdateComment(c.commentId)}>Save</Button>
                                    <Button size="small" onClick={() => setEditingCommentId(null)}>Cancel</Button>
                                </Box>
                            ) : (
                                <ListItemText primary={c.commentText} secondary={new Date(c.createdAt).toLocaleString()} />
                            )}
                        </ListItem>
                    ))}
                </List>

                {/* Add Comment Input */}
                <Box mt={2} display="flex" gap={2}>
                    <TextField fullWidth size="small" label="Add clinical notes..." value={newComment} onChange={(e) => setNewComment(e.target.value)} />
                    <Button variant="contained" startIcon={<AddIcon />} onClick={handleAddComment}>Add</Button>
                </Box>
            </CardContent>
        </Card>
      )}

      {/* Manage Dialog */}
      <Dialog open={openManageDialog} onClose={() => setOpenManageDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>Manage Tests</DialogTitle>
        <DialogContent dividers><Grid container spacing={2}>{allTestTypes.map(t=>(<Grid item xs={6} key={t.testTypeId}><FormControlLabel control={<Checkbox checked={selectedTestCodes.includes(t.testCode)} onChange={()=>handleToggleTest(t.testCode)}/>} label={t.testName}/></Grid>))}</Grid></DialogContent>
        <DialogActions><Button onClick={()=>setOpenManageDialog(false)}>Cancel</Button><Button variant="contained" onClick={handleSaveManagedItems}>Save</Button></DialogActions>
      </Dialog>

      {/* Global Confirmation Dialog */}
      <Dialog open={openConfirm} onClose={() => setOpenConfirm(false)}>
        <DialogTitle>Confirmation</DialogTitle>
        <DialogContent><DialogContentText>{confirmText}</DialogContentText></DialogContent>
        <DialogActions>
            <Button onClick={() => setOpenConfirm(false)}>No</Button>
            <Button onClick={onConfirm} variant="contained" color="primary" autoFocus>Yes</Button>
        </DialogActions>
      </Dialog>

      {/* Notification Snackbar */}
      <Snackbar open={snack.open} autoHideDuration={4000} onClose={() => setSnack({ ...snack, open: false })} anchorOrigin={{ vertical: 'top', horizontal: 'right' }}>
        <Alert severity={snack.type} onClose={() => setSnack({ ...snack, open: false })}>{snack.msg}</Alert>
      </Snackbar>
    </Box>
  );
}