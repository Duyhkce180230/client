import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import {
  Box, Card, CardContent, Typography, Grid, TextField, Button,
  Divider, Checkbox, FormControlLabel, CircularProgress, MenuItem, Snackbar, Alert
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import SaveIcon from '@mui/icons-material/Save';
import testOrderService from '../../services/testOrderService';
import patientService from '../../services/patientService';
import medicalRecordService from '../../services/medicalRecordService';

const AddTestOrderPage = () => {
  const { patientId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [patient, setPatient] = useState(null);
  const [medicalRecord, setMedicalRecord] = useState(null);
  const [testTypes, setTestTypes] = useState([]);
  const [selectedTestTypes, setSelectedTestTypes] = useState([]);
  const [priority, setPriority] = useState('NORMAL');
  const [clinicalNotes, setClinicalNotes] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [snack, setSnack] = useState({ open: false, message: "", severity: "success" });

  useEffect(() => { loadData(); }, [patientId]);

  const showSnack = (msg, sev = "success") => {
    setSnack({ open: true, message: msg, severity: sev });
  };

  const loadData = async () => {
    try {
      setLoading(true);
      const searchParams = new URLSearchParams(location.search);
      const preSelectedRecordId = searchParams.get("recordId");

      const [patRes, typesRes] = await Promise.all([
        patientService.getPatient(patientId),
        testOrderService.getTestTypes()
      ]);

      setPatient(patRes.data || patRes);
      setTestTypes(typesRes.data || typesRes || []);

      // Lấy Medical Record (ưu tiên ID từ URL, nếu không có thì lấy mới nhất)
      let recordRes = null;
      if (preSelectedRecordId) {
          try { recordRes = await medicalRecordService.get(preSelectedRecordId); } catch(e){}
      } else {
          try { recordRes = await patientService.getLatestMedicalRecord(patientId); } catch(e){}
      }

      const recordData = recordRes?.data || recordRes;
      setMedicalRecord(recordData);

      if (recordData?.clinicalNotes) {
          setClinicalNotes(recordData.clinicalNotes);
      }

    } catch (err) {
      showSnack("Failed to load data.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleToggleTest = (id) => {
    setSelectedTestTypes(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const handleSubmit = async () => {
    if (selectedTestTypes.length === 0) {
      showSnack('Please select at least one test type', 'warning'); return;
    }
    setSubmitting(true);
    try {
      const payload = {
        patientId: parseInt(patientId),
        patientMedicalRecordId: medicalRecord?.patientMedicalRecordId || medicalRecord?.id || null,
        testTypeIds: selectedTestTypes,
        priority, clinicalNotes
      };

      await testOrderService.createTestOrder(payload);
      showSnack('Test order created successfully!', 'success');

      setTimeout(() => {
        // Quay lại trang chi tiết record nếu có, hoặc trang bệnh nhân
        if (medicalRecord?.id || medicalRecord?.patientMedicalRecordId) {
            const recId = medicalRecord.id || medicalRecord.patientMedicalRecordId;
            navigate(`/patients/${patientId}/records/${recId}`);
        } else {
            navigate(`/patients/${patientId}`);
        }
      }, 1500);

    } catch (err) {
      showSnack('Failed to create: ' + (err.response?.data?.message || err.message), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Box p={5} display="flex" justifyContent="center"><CircularProgress /></Box>;

  return (
    <Box sx={{ p: 3, maxWidth: 1200, mx: 'auto', mt: 8 }}>
      <Box display="flex" alignItems="center" mb={3}>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate(-1)} sx={{ mr: 2 }}>Back</Button>
        <Typography variant="h4" fontWeight="bold" color="primary">Add Test Order</Typography>
      </Box>

      <Grid container spacing={3}>
        <Grid item xs={12} md={4}>
          <Card elevation={3}>
            <CardContent>
              <Typography variant="h6" gutterBottom>Patient Info</Typography>
              <Divider sx={{ mb: 2 }} />
              <Box display="flex" flexDirection="column" gap={1}>
                <Typography><strong>Name:</strong> {patient?.fullName}</Typography>
                <Typography><strong>Code:</strong> {patient?.patientCode}</Typography>
                {/* HIỂN THỊ DOB / GENDER */}
                <Typography><strong>DOB / Gender:</strong> {patient?.dateOfBirth} / {patient?.gender}</Typography>
              </Box>
              {medicalRecord && (
                  <Box mt={3} p={2} bgcolor="#f0f7ff" borderRadius={2} border="1px dashed #1976d2">
                      <Typography variant="subtitle2" color="primary" fontWeight="bold">Linked Record:</Typography>
                      <Typography variant="body2">{medicalRecord.recordDate} - {medicalRecord.recordType}</Typography>
                  </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={8}>
          <Card elevation={3}>
            <CardContent>
              <Grid container spacing={2} mb={3}>
                <Grid item xs={6}>
                  <TextField select label="Priority" fullWidth value={priority} onChange={(e) => setPriority(e.target.value)}>
                    {['LOW', 'NORMAL', 'HIGH', 'URGENT'].map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}
                  </TextField>
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    label="Clinical Notes"
                    multiline rows={2}
                    fullWidth
                    value={clinicalNotes}
                    // SET CỨNG READ-ONLY NẾU CÓ RECORD
                    InputProps={{
                        readOnly: !!medicalRecord,
                        style: {
                            backgroundColor: medicalRecord ? '#f5f5f5' : 'white',
                            color: medicalRecord ? '#666' : 'inherit'
                        }
                    }}
                    onChange={(e) => !medicalRecord && setClinicalNotes(e.target.value)}
                  />
                </Grid>
              </Grid>

              <Typography variant="h6" gutterBottom>Select Tests</Typography>
              <Grid container spacing={2}>
                {testTypes.map((type) => (
                  <Grid item xs={6} key={type.testTypeId}>
                    <Box
                      onClick={() => handleToggleTest(type.testTypeId)}
                      sx={{
                        p: 1.5, border: '1px solid', borderRadius: 2, cursor: 'pointer',
                        borderColor: selectedTestTypes.includes(type.testTypeId) ? 'primary.main' : 'divider',
                        bgcolor: selectedTestTypes.includes(type.testTypeId) ? '#e3f2fd' : 'white'
                      }}
                    >
                      <FormControlLabel
                        control={<Checkbox checked={selectedTestTypes.includes(type.testTypeId)} />}
                        label={type.testName}
                        sx={{ pointerEvents: 'none', m: 0 }}
                      />
                    </Box>
                  </Grid>
                ))}
              </Grid>

              <Box mt={3} display="flex" justifyContent="flex-end">
                <Button variant="contained" startIcon={<SaveIcon />} onClick={handleSubmit} disabled={submitting}>
                  Create Order
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Snackbar open={snack.open} autoHideDuration={4000} onClose={() => setSnack({ ...snack, open: false })} anchorOrigin={{ vertical: 'top', horizontal: 'right' }}>
        <Alert severity={snack.severity} onClose={() => setSnack({ ...snack, open: false })}>{snack.message}</Alert>
      </Snackbar>
    </Box>
  );
};
export default AddTestOrderPage;