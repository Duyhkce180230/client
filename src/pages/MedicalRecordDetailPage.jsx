import { useEffect, useState, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
    Box, Button, Card, CardContent, Typography, Stack, Chip, Grid,
    Divider, Paper, TextField, MenuItem, IconButton, Tooltip,
    Dialog, DialogTitle, DialogContent, DialogActions, DialogContentText,
    Snackbar, Alert
} from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import AddIcon from "@mui/icons-material/Add";
import VisibilityIcon from "@mui/icons-material/Visibility";
import PrintIcon from "@mui/icons-material/Print";
import FilterListIcon from "@mui/icons-material/FilterList";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import BlockIcon from "@mui/icons-material/Block";

import patientService from "../services/patientService";
import medicalRecordService from "../services/medicalRecordService";
import testOrderService from "../services/testOrderService";

const getStatusColor = (status) => {
    if (status === 'COMPLETED') return 'success';
    if (status === 'IN_PROGRESS') return 'info';
    if (status === 'CANCELLED') return 'error';
    return 'warning';
};

export default function MedicalRecordDetailPage() {
    const { patientId, recordId } = useParams();
    const navigate = useNavigate();

    const [patient, setPatient] = useState(null);
    const [record, setRecord] = useState(null);
    const [originalOrders, setOriginalOrders] = useState([]);
    const [filteredOrders, setFilteredOrders] = useState([]);
    const [loadingOrders, setLoadingOrders] = useState(false);

    // Dialog & Notification
    const [openPriorityDialog, setOpenPriorityDialog] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [newPriority, setNewPriority] = useState("NORMAL");

    const [openConfirm, setOpenConfirm] = useState(false);
    const [confirmAction, setConfirmAction] = useState(null);
    const [confirmText, setConfirmText] = useState("");

    const [snack, setSnack] = useState({ open: false, msg: "", type: "success" });

    // Filters
    const [searchOrder, setSearchOrder] = useState("");
    const [filterStatus, setFilterStatus] = useState("ALL");
    const [filterPriority, setFilterPriority] = useState("ALL");
    const [filterDate, setFilterDate] = useState("");

    //AI
    const [aiReviewResult, setAiReviewResult] = useState(null);
    const [openAiDialog, setOpenAiDialog] = useState(false);


    useEffect(() => { loadData(); }, [patientId, recordId]);

    // Client-side filtering logic
    useEffect(() => {
        let result = [...originalOrders];
        if (searchOrder) result = result.filter(o => o.orderNumber.toLowerCase().includes(searchOrder.toLowerCase()));
        if (filterStatus !== "ALL") result = result.filter(o => o.status === filterStatus);
        if (filterPriority !== "ALL") result = result.filter(o => o.priority === filterPriority);
        if (filterDate) result = result.filter(o => o.createdAt && o.createdAt.startsWith(filterDate));
        setFilteredOrders(result);
    }, [searchOrder, filterStatus, filterPriority, filterDate, originalOrders]);

    const showSnack = (msg, type="success") => setSnack({ open: true, msg, type });

    const loadData = async () => {
        try {
            const patRes = await patientService.get(patientId);
            setPatient(patRes.data || patRes);
            const recRes = await medicalRecordService.get(recordId);
            setRecord(recRes.data || recRes);
            await loadOrders();
        } catch (err) { console.error(err); }
    };

    const loadOrders = async () => {
        setLoadingOrders(true);
        try {
            const orderRes = await testOrderService.getTestOrdersByMedicalRecord(recordId);
            const orderData = orderRes?.data || orderRes || [];
            const mapped = orderData.map((o) => ({ id: o.testOrderId, ...o }));
            setOriginalOrders(mapped);
            setFilteredOrders(mapped);
        } finally { setLoadingOrders(false); }
    };

    // --- ACTIONS ---

    const handlePrint = async (orderId) => {
        try {
            await testOrderService.printOrderPdf(orderId);
        } catch (e) {
            showSnack("Error downloading PDF", "error");
        }
    };

    // Cancel Order
    const handleCancelClick = (id) => {
        setConfirmText("Are you sure you want to CANCEL this test order? This action cannot be undone.");
        setConfirmAction(() => async () => {
            try {
                await testOrderService.cancelTestOrder(id);
                showSnack("Order cancelled successfully");
                loadOrders();
            } catch (e) {
                showSnack(e.response?.data?.message || "Failed to cancel order", "error");
            }
        });
        setOpenConfirm(true);
    };

    const handleAIReview = async (order) => {
        const { testOrderId, status } = order;

        if (status === "AI_REVIEWED") {
            // Đơn đã được AI review → chỉ cần lấy lại kết quả
            try {
                const result = await testOrderService.getAiReview(testOrderId);
                setAiReviewResult(result?.data || result);
                setOpenAiDialog(true);
                showSnack("AI review result already exists");
            } catch (e) {
                showSnack("Unable to fetch AI review result", "error");
            }
            return;
        }

        if (status !== "COMPLETED") {
            // Đơn chưa hoàn thành → không gọi AI Review
            showSnack("Only COMPLETED orders can be reviewed by AI", "error");
            return;
        }

        // Đơn đã COMPLETED nhưng chưa AI_REVIEWED → gọi AI Review
        try {
            const result = await testOrderService.aiReview(testOrderId);
            setAiReviewResult(result?.data || result);
            setOpenAiDialog(true);
            showSnack("AI reviewed successfully");
        } catch (e) {
            if (e.response?.status === 409) {
                const result = await testOrderService.getAiReview(testOrderId);
                setAiReviewResult(result?.data || result);
                setOpenAiDialog(true);
                showSnack("AI review result already exists");
            } else {
                showSnack(e.response?.data?.message || "Error occurred while calling AI Review", "error");
            }
        }
    };


    // Confirm Dialog Handler
    const handleConfirm = async () => {
        if(confirmAction) await confirmAction();
        setOpenConfirm(false);
    }

    // Edit Priority
    const handleOpenEditPriority = (order) => {
        setSelectedOrder(order);
        setNewPriority(order.priority);
        setOpenPriorityDialog(true);
    };

    // Submit Priority
    const handleSubmitPriority = async () => {
        if (!selectedOrder) return;
        try {
            await testOrderService.updatePriority(selectedOrder.testOrderId, newPriority);
            showSnack("Priority updated successfully");
            setOpenPriorityDialog(false);
            loadOrders();
        } catch (e) {
            // FIX: Log lỗi ra console để debug
            console.error("Update priority error:", e);
            showSnack(e.response?.data?.message || "Failed to update priority", "error");
        }
    };

    const orderColumns = useMemo(() => [
        { field: "orderNumber", headerName: "Order Number", minWidth: 180, flex: 1 },
        {
            field: "status", headerName: "Status", minWidth: 130, flex: 0.8,
            renderCell: (p) => (
                <Chip label={p.value} color={getStatusColor(p.value)} size="small" sx={{ fontWeight: 'bold' }} />
            )
        },
        {
            field: "priority", headerName: "Priority", minWidth: 120, flex: 0.7,
            renderCell: (p) => (
                <Chip label={p.value} variant="outlined" size="small" color={p.value === 'URGENT' ? 'error' : 'default'} />
            )
        },
        {
            field: "createdAt", headerName: "Created At", minWidth: 180, flex: 1,
            valueFormatter: (p) => p.value ? new Date(p.value).toLocaleString() : ""
        },
        {
            field: "actions", headerName: "Actions", minWidth: 180, flex: 1, sortable: false,
            renderCell: (params) => {
                const status = params.row.status;
                const isCancelled = status === 'CANCELLED';
                const isCompleted = status === 'COMPLETED';
                const isAiReviewed = status === 'AI_REVIEWED';

                return (
                    <Stack direction="row" spacing={1}>
                        <Tooltip title="View Detail">
                            <IconButton size="small" color="primary" disabled={isCancelled}
                                onClick={() => navigate(`/test-orders/${params.row.testOrderId}`)}>
                                <VisibilityIcon />
                            </IconButton>
                        </Tooltip>

                        {/* Edit Priority: Chỉ hiện khi chưa xong/hủy */}
                        {!isCancelled && !isCompleted && !isAiReviewed &&  (
                            <Tooltip title="Edit Priority">
                                <IconButton size="small" sx={{ color: '#fb8c00' }}
                                    onClick={() => handleOpenEditPriority(params.row)}>
                                    <EditIcon />
                                </IconButton>
                            </Tooltip>
                        )}

                        {/* Print: Chỉ hiện khi xong */}
                        {(isCompleted || isAiReviewed) && (
                            <Tooltip title="Print Report">
                                <IconButton size="small" color="secondary" onClick={() => handlePrint(params.row.testOrderId)}>
                                    <PrintIcon />
                                </IconButton>
                            </Tooltip>
                        )}

                        {/* Cancel: Chỉ hiện khi Pending/In-Progress */}
                        {!isCompleted && !isCancelled && !isAiReviewed && (
                            <Tooltip title="Cancel Order">
                                <IconButton size="small" color="error" onClick={() => handleCancelClick(params.row.testOrderId)}>
                                    <DeleteIcon />
                                </IconButton>
                            </Tooltip>
                        )}

                        {isCompleted && (
                            <Tooltip title="Review by AI">
                                <IconButton size="small" color="primary" onClick={() => handleAIReview(params.row)}>
                                    <span style={{ fontSize: 20 }}>🤖</span>
                                </IconButton>
                            </Tooltip>
                        )}

                        {isAiReviewed && (
                            <Tooltip title="View AI Review">
                                <IconButton size="small" color="primary" onClick={() => handleAIReview(params.row)}>
                                    <span style={{ fontSize: 20 }}>🤖</span>
                                </IconButton>
                            </Tooltip>
                        )}

                        {/* Disabled Icon for Cancelled */}
                        {isCancelled && <BlockIcon fontSize="small" color="disabled" />}
                    </Stack>
                );
            },
        },
    ], [navigate]);

    return (
        <Box p={3} sx={{ mt: 8, maxWidth: 1400, mx: "auto" }}>
            <Box display="flex" alignItems="center" mb={3}>
                <Button startIcon={<ArrowBackIcon />} onClick={() => navigate(`/patients/${patientId}`)} sx={{ mr: 2 }}>Back</Button>
                <Typography variant="h4" fontWeight="bold" color="primary">Record Detail</Typography>
            </Box>

            <Grid container spacing={3}>
                <Grid item xs={12} md={4}>
                    <Stack spacing={3}>
                        <Card elevation={3}>
                            <CardContent>
                                <Typography variant="h6" fontWeight="bold" gutterBottom color="primary">Patient Info</Typography>
                                <Divider sx={{ mb: 2 }} />
                                <Box display="flex" flexDirection="column" gap={1}>
                                    <Typography><b>Name:</b> {patient?.fullName}</Typography>
                                    <Typography><b>Code:</b> {patient?.patientCode}</Typography>
                                    <Typography><b>DOB:</b> {patient?.dateOfBirth}</Typography>
                                </Box>
                            </CardContent>
                        </Card>
                        {record && (
                            <Card elevation={3}>
                                <CardContent>
                                    <Typography variant="h6" fontWeight="bold" gutterBottom color="secondary">Clinical Info</Typography>
                                    <Divider sx={{ mb: 2 }} />
                                    <Typography variant="subtitle2" fontWeight="bold">Diagnosis</Typography>
                                    <Box bgcolor="#f5f5f5" p={1} borderRadius={1} mb={2}>
                                        <Typography variant="body2">{record.clinicalNotes || "N/A"}</Typography>
                                    </Box>
                                    <Typography variant="subtitle2" fontWeight="bold">History</Typography>
                                    <Box bgcolor="#f5f5f5" p={1} borderRadius={1}>
                                        <Typography variant="body2">{record.medicalHistory || "None"}</Typography>
                                    </Box>
                                </CardContent>
                            </Card>
                        )}
                    </Stack>
                </Grid>

                <Grid item xs={12} md={8}>
                    <Card elevation={3} sx={{ height: '100%' }}>
                        <CardContent>
                            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                                <Typography variant="h6" fontWeight="bold">Related Test Orders</Typography>
                                <Button variant="contained" startIcon={<AddIcon />} onClick={() => navigate(`/patients/${patientId}/test-orders/new?recordId=${recordId}`)}>
                                    New Test Order
                                </Button>
                            </Box>

                            <Paper variant="outlined" sx={{ p: 2, mb: 2, bgcolor: '#f9f9f9', display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
                                <TextField size="small" label="Search Order #" value={searchOrder} onChange={(e) => setSearchOrder(e.target.value)} />
                                <TextField select size="small" label="Status" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} sx={{ minWidth: 130 }}>
                                    <MenuItem value="ALL">All Status</MenuItem>
                                    <MenuItem value="PENDING">Pending</MenuItem>
                                    <MenuItem value="IN_PROGRESS">In Progress</MenuItem>
                                    <MenuItem value="COMPLETED">Completed</MenuItem>
                                    <MenuItem value="CANCELLED">Cancelled</MenuItem>
                                    <MenuItem value="AI_REVIEWED">AI Reviewed</MenuItem>
                                </TextField>
                                <TextField select size="small" label="Priority" value={filterPriority} onChange={(e) => setFilterPriority(e.target.value)} sx={{ minWidth: 130 }}>
                                    <MenuItem value="ALL">All Priority</MenuItem>
                                    <MenuItem value="NORMAL">Normal</MenuItem>
                                    <MenuItem value="HIGH">High</MenuItem>
                                    <MenuItem value="URGENT">Urgent</MenuItem>
                                </TextField>
                                <TextField type="date" size="small" label="Date" InputLabelProps={{ shrink: true }} value={filterDate} onChange={(e) => setFilterDate(e.target.value)} />
                                <Tooltip title="Clear Filters">
                                    <IconButton onClick={() => { setSearchOrder(""); setFilterStatus("ALL"); setFilterPriority("ALL"); setFilterDate(""); }}>
                                        <FilterListIcon />
                                    </IconButton>
                                </Tooltip>
                            </Paper>

                            <DataGrid
                                autoHeight rows={filteredOrders} columns={orderColumns}
                                loading={loadingOrders} disableRowSelectionOnClick
                                pageSizeOptions={[5, 10]}
                                initialState={{ pagination: { paginationModel: { pageSize: 5 } } }}
                                sx={{ border: 'none' }}
                            />
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            {/* Dialog Edit Priority */}
            <Dialog open={openPriorityDialog} onClose={() => setOpenPriorityDialog(false)} maxWidth="xs" fullWidth>
                <DialogTitle>Edit Priority</DialogTitle>
                <DialogContent>
                    <Box pt={1}>
                        <TextField select fullWidth label="Priority" value={newPriority} onChange={(e) => setNewPriority(e.target.value)}>
                            {['LOW', 'NORMAL', 'HIGH', 'URGENT'].map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}
                        </TextField>
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenPriorityDialog(false)}>Cancel</Button>
                    <Button variant="contained" onClick={handleSubmitPriority}>Save</Button>
                </DialogActions>
            </Dialog>

            {/* Global Confirm Dialog */}
            <Dialog open={openConfirm} onClose={() => setOpenConfirm(false)}>
                <DialogTitle>Confirmation</DialogTitle>
                <DialogContent><DialogContentText>{confirmText}</DialogContentText></DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenConfirm(false)}>No</Button>
                    <Button onClick={handleConfirm} variant="contained" color="error" autoFocus>Yes</Button>
                </DialogActions>
            </Dialog>

            <Dialog open={openAiDialog} onClose={() => setOpenAiDialog(false)} maxWidth="sm" fullWidth>
                <DialogTitle>AI Review Result</DialogTitle>
                <DialogContent dividers>
                    <Typography variant="subtitle1" gutterBottom>
                        {aiReviewResult?.aiComments || "No comments"}
                    </Typography>
                    <Divider sx={{ my: 2 }} />
                    {(aiReviewResult?.items || []).map((item, idx) => (
                        <Box key={idx} sx={{ mb: 2 }}>
                            <Typography variant="body2">
                                <b>{item.code}</b> ({item.name}): {item.value} {item.unit} | Ref: {item.refLow} – {item.refHigh} | <b>{item.flag}</b>
                            </Typography>
                            <Typography variant="caption" color="text.secondary">{item.comment}</Typography>
                        </Box>
                    ))}
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenAiDialog(false)}>Close</Button>
                    <Button variant="contained" color="primary" onClick={async () => {
                        try {
                            const confirmRes = await testOrderService.aiConfirm(aiReviewResult.orderId);
                            setAiReviewResult(confirmRes.data || confirmRes);
                            showSnack("AI result confirmed");

                            await loadOrders();

                            setOpenAiDialog(false);
                        } catch (e) {
                            showSnack(e.response?.data?.message || "Failed to confirm AI review", "error");
                        }
                    }}>
                        Confirm AI Review
                    </Button>
                </DialogActions>
            </Dialog>


            {/* Global Snackbar */}
            <Snackbar open={snack.open} autoHideDuration={4000} onClose={() => setSnack({ ...snack, open: false })} anchorOrigin={{ vertical: 'top', horizontal: 'right' }}>
                <Alert severity={snack.type} onClose={() => setSnack({ ...snack, open: false })}>{snack.msg}</Alert>
            </Snackbar>
        </Box>
    );
}