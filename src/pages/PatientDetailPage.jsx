import { useEffect, useState } from "react";
import {
  Box, Button, Card, CardContent, Dialog, DialogContent, DialogTitle,
  TextField, Typography, Grid, IconButton, Stack
} from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import { useNavigate, useParams } from "react-router-dom";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import VisibilityIcon from "@mui/icons-material/Visibility";
import EditIcon from "@mui/icons-material/Edit";
import AddIcon from "@mui/icons-material/Add";

import patientService from "../services/patientService";
import medicalRecordService from "../services/medicalRecordService";
import RecordForm from "./RecordForm";

export default function PatientDetailPage() {
  const { patientId } = useParams();
  const navigate = useNavigate();

  const [patient, setPatient] = useState(null);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({ keyword: "" });
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 10 });
  const [rowCount, setRowCount] = useState(0);

  const [openRec, setOpenRec] = useState(false);
  const [editingRec, setEditingRec] = useState(null);

  useEffect(() => { loadPatient(); }, [patientId]);
  useEffect(() => { loadRecords(); }, [paginationModel, filters, patientId]);

  const loadPatient = async () => {
    try {
      const res = await patientService.get(patientId);
      setPatient(res.data || res);
      await loadRecords();
    } catch (err) { console.error(err); }
  };

  const loadRecords = async () => {
    setLoading(true);
    try {
      const res = await medicalRecordService.search({
        patientId, keyword: filters.keyword,
        page: paginationModel.page, size: paginationModel.pageSize,
      });
      const data = res || {};
      setRecords(data.content || []);
      setRowCount(data.totalElements || 0);
    } catch (err) { setRecords([]); }
    finally { setLoading(false); }
  };


  // ✅ ĐÃ CẬP NHẬT: Thêm đầy đủ các cột thông tin
  const columns = [
    { field: "recordDate", headerName: "Date", minWidth: 120 },
    { field: "recordType", headerName: "Type", minWidth: 120 },

    // Các cột mới thêm vào
    { field: "medicalHistory", headerName: "History", minWidth: 200, flex: 1 },
    { field: "currentMedications", headerName: "Medications", minWidth: 200, flex: 1 },
    { field: "allergies", headerName: "Allergies", minWidth: 150, flex: 0.8 },
    { field: "clinicalNotes", headerName: "Diagnosis/Notes", minWidth: 200, flex: 1 },
    { field: "lastTestDate", headerName: "Last Test", minWidth: 120 },

    {
      field: "actions", headerName: "Actions", minWidth: 220, sortable: false,
      renderCell: (p) => (
        <Stack direction="row" spacing={1}>
          <Button
            size="small"
            variant="outlined"
            startIcon={<EditIcon />}
            onClick={() => { setEditingRec(p.row); setOpenRec(true); }}
          >
            Edit
          </Button>
          <Button
            size="small"
            variant="contained"
            startIcon={<VisibilityIcon />}
            onClick={() => navigate(`/patients/${patientId}/records/${p.row.id}`)}
            sx={{ textTransform: 'none' }}
          >
            View Detail
          </Button>
        </Stack>
      ),
    },
  ];

  return (
    <Box p={3} sx={{ mt: 8, maxWidth: 1400, mx: "auto" }}>
      {/* Header */}
      <Box display="flex" alignItems="center" mb={3}>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate("/patients")} sx={{ mr: 2 }}>
          Back List
        </Button>
        <Typography variant="h4" fontWeight="bold" color="primary">Patient Dashboard</Typography>
      </Box>

      {/* Patient Info Card */}
      {patient && (
        <Card sx={{ mb: 3, borderLeft: '5px solid #1976d2' }}>
          <CardContent>
            <Typography variant="h6" gutterBottom fontWeight="bold">Patient Information</Typography>
            <Grid container spacing={2}>
              <Grid item xs={3}><Typography variant="caption" color="text.secondary">Full Name</Typography><Typography variant="body1" fontWeight="500">{patient.fullName}</Typography></Grid>
              <Grid item xs={3}><Typography variant="caption" color="text.secondary">Code</Typography><Typography variant="body1">{patient.patientCode}</Typography></Grid>
              <Grid item xs={3}><Typography variant="caption" color="text.secondary">DOB</Typography><Typography variant="body1">{patient.dateOfBirth}</Typography></Grid>
              <Grid item xs={3}><Typography variant="caption" color="text.secondary">Phone</Typography><Typography variant="body1">{patient.phoneNumber}</Typography></Grid>
            </Grid>
          </CardContent>
        </Card>
      )}

      {/* Medical Records Section */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h5" fontWeight="bold">Medical Records</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => { setEditingRec(null); setOpenRec(true); }}>
          Add Record
        </Button>
      </Box>

      <Card>
        <CardContent>
          <TextField
            size="small" placeholder="Search records..."
            value={filters.keyword}
            onChange={(e) => setFilters({ keyword: e.target.value })}
            sx={{ mb: 2, width: 300 }}
          />
          <DataGrid
            autoHeight loading={loading} rows={records} columns={columns}
            rowCount={rowCount} paginationMode="server"
            pageSizeOptions={[10, 25]} paginationModel={paginationModel}
            onPaginationModelChange={setPaginationModel}
            sx={{
                border: 'none',
                "& .MuiDataGrid-columnHeaders": { backgroundColor: "#f5f5f5", fontWeight: "bold" },
                "& .MuiDataGrid-root": { overflowX: 'auto' }
            }}
          />
        </CardContent>
      </Card>

      {/* Record Dialog */}
      <Dialog open={openRec} onClose={() => setOpenRec(false)} maxWidth="md" fullWidth>
        <DialogTitle>{editingRec ? "Edit Record" : "Add Record"}</DialogTitle>
        <DialogContent>
          <RecordForm
            editing={editingRec} patientId={patientId}
            onSaved={() => { setOpenRec(false); loadRecords(); }}
            onCancel={() => setOpenRec(false)}
          />
        </DialogContent>
      </Dialog>
    </Box>
  );
}