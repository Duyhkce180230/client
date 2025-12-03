import { useEffect, useState } from "react";
import { Box, Button, Grid, MenuItem, TextField, Snackbar, Alert } from "@mui/material";
import medicalRecordService from "../services/medicalRecordService";
import dayjs from "dayjs";

const RECORD_TYPES = ["GENERAL", "FOLLOW_UP", "CHRONIC", "OTHER"];

export default function RecordForm({
  patientId: propPatientId,
  editing,
  onSaved,
  onCancel,
}) {
  const patientId = propPatientId;

  // Đặt giá trị ngày hiện tại làm mặc định cho Record Date
  const today = dayjs().format("YYYY-MM-DD");

  const [form, setForm] = useState({
    recordDate: today,  // Đặt mặc định ngày hiện tại
    recordType: "",
    medicalHistory: "",
    currentMedications: "",
    allergies: "",
    clinicalNotes: "",
    lastTestDate: "",
  });

  const [errors, setErrors] = useState({});
  const [snackMessage, setSnackMessage] = useState("");  // Snackbar message
  const [snackOpen, setSnackOpen] = useState(false); // Snackbar open state

  useEffect(() => {
    if (editing) {
      setForm({
        recordDate: editing.recordDate || today,  // Đảm bảo rằng recordDate là ngày hiện tại nếu không có giá trị
        recordType: editing.recordType || "",
        medicalHistory: editing.medicalHistory || "",
        currentMedications: editing.currentMedications || "",
        allergies: editing.allergies || "",
        clinicalNotes: editing.clinicalNotes || "",
        lastTestDate: editing.lastTestDate || "",
      });
    }
  }, [editing, today]);

  // Bỏ qua kiểm tra ngày tương lai và quá khứ
  const validate = () => {
    const e = {};

    // Kiểm tra các trường bắt buộc khác
    if (!form.medicalHistory?.trim()) e.medicalHistory = "Medical History is required";
    if (!form.currentMedications?.trim()) e.currentMedications = "Current Medications are required";
    if (!form.clinicalNotes?.trim()) e.clinicalNotes = "Clinical Notes are required";

    setErrors(e);  // Cập nhật trạng thái lỗi
    return !Object.keys(e).length; // Nếu không có lỗi, trả về true
  };

  const submit = async () => {
    console.log('Đang gửi form...');
    if (!validate()) {
      console.log('Kiểm tra không thành công');
      console.log('Errors:', errors);  // In ra lỗi để kiểm tra
      return;
    }

    const numericPatientId = Number(patientId);
    if (!numericPatientId) {
      alert("Thiếu patientId (URL hoặc prop không hợp lệ)");
      return;
    }

    const payload = {
      patientId: numericPatientId,
      recordType: form.recordType || "GENERAL",
      medicalHistory: form.medicalHistory,
      currentMedications: form.currentMedications,
      allergies: form.allergies,
      clinicalNotes: form.clinicalNotes,
      recordDate: dayjs(form.recordDate).format("YYYY-MM-DD"),
      lastTestDate: form.lastTestDate
        ? dayjs(form.lastTestDate).format("YYYY-MM-DD")
        : null,
    };

    try {
      if (editing?.id) {
        await medicalRecordService.update(editing.id, payload);
        setSnackMessage("Cập nhật hồ sơ y tế thành công!");
      } else {
        await medicalRecordService.create(payload);
        setSnackMessage("Tạo hồ sơ y tế thành công!");
      }

      setSnackOpen(true); // Hiển thị thông báo thành công

      // Đóng snackbar sau 5 giây
      setTimeout(() => {
        setSnackOpen(false); // Đóng thông báo sau 5 giây
      }, 5000);

      onSaved?.();  // Callback nếu có
    } catch (err) {
      console.error(err);
      alert(err?.response?.data?.message || "Lỗi khi lưu hồ sơ y tế");
    }
  };

  const handleSnackClose = () => {
    setSnackOpen(false);
  };

  return (
    <Box sx={{ mt: 1 }}>
      <Grid container spacing={2}>
        {/* Record Date */}
        <Grid item xs={12} md={4}>
          <TextField
            fullWidth
            type="date"
            label="Record Date"
            InputLabelProps={{ shrink: true }}
            value={form.recordDate || ""}
            error={!!errors.recordDate}  // Kiểm tra lỗi cho trường này
            helperText={errors.recordDate}  // Hiển thị thông báo lỗi dưới trường
            onChange={(e) =>
              setForm((f) => ({ ...f, recordDate: e.target.value }))
            }
          />
        </Grid>

        {/* Record Type */}
        <Grid item xs={12} md={8}>
          <TextField
            select
            fullWidth
            label="Record Type"
            value={form.recordType || ""}
            onChange={(e) =>
              setForm((f) => ({ ...f, recordType: e.target.value }))
            }
          >
            {RECORD_TYPES.map((t) => (
              <MenuItem key={t} value={t}>
                {t}
              </MenuItem>
            ))}
          </TextField>
        </Grid>

        {/* Medical History */}
        <Grid item xs={12}>
          <TextField
            fullWidth
            multiline
            minRows={2}
            label="Medical History"
            value={form.medicalHistory}
            error={!!errors.medicalHistory}
            helperText={errors.medicalHistory}
            onChange={(e) =>
              setForm((f) => ({ ...f, medicalHistory: e.target.value }))
            }
          />
        </Grid>

        {/* Current Medications */}
        <Grid item xs={12}>
          <TextField
            fullWidth
            multiline
            minRows={2}
            label="Current Medications"
            value={form.currentMedications}
            error={!!errors.currentMedications}
            helperText={errors.currentMedications}
            onChange={(e) =>
              setForm((f) => ({ ...f, currentMedications: e.target.value }))
            }
          />
        </Grid>

        {/* Allergies */}
        <Grid item xs={12}>
          <TextField
            fullWidth
            label="Allergies"
            value={form.allergies}
            onChange={(e) =>
              setForm((f) => ({ ...f, allergies: e.target.value }))
            }
          />
        </Grid>

        {/* Last Test Date */}
        <Grid item xs={12} md={4}>
          <TextField
            fullWidth
            type="date"
            label="Last Test Date"
            InputLabelProps={{ shrink: true }}
            value={form.lastTestDate || ""}
            error={!!errors.lastTestDate}  // Kiểm tra lỗi cho trường này
            helperText={errors.lastTestDate}  // Hiển thị thông báo lỗi dưới trường
            onChange={(e) =>
              setForm((f) => ({ ...f, lastTestDate: e.target.value }))
            }
          />
        </Grid>

        {/* Clinical Notes */}
        <Grid item xs={12} md={8}>
          <TextField
            fullWidth
            multiline
            minRows={2}
            label="Clinical Notes"
            value={form.clinicalNotes}
            error={!!errors.clinicalNotes}
            helperText={errors.clinicalNotes}
            onChange={(e) =>
              setForm((f) => ({ ...f, clinicalNotes: e.target.value }))
            }
          />
        </Grid>
      </Grid>

      <Box mt={2} display="flex" gap={1}>
        <Button variant="contained" onClick={submit}>
          {editing?.id ? "Update" : "Create"}
        </Button>
        <Button onClick={onCancel}>Cancel</Button>
      </Box>

      {/* Success Snackbar */}
      <Snackbar
        open={snackOpen}
        onClose={handleSnackClose}  // Allow closing manually
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert onClose={handleSnackClose} severity="success" sx={{ width: "100%" }}>
          {snackMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
}
