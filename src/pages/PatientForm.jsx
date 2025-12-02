import { useEffect, useState } from "react";
import { Box, Button, Grid, MenuItem, TextField, Snackbar, Alert } from "@mui/material";
import patientService from "../services/patientService";

const GENDERS = ["MALE", "FEMALE", "OTHER"];

export default function PatientForm({ editing, onSaved, onCancel }) {
  const [form, setForm] = useState({
    fullName: "",
    gender: "",
    dateOfBirth: "",
    phoneNumber: "",
    address: "",
    email: "",
    identityNumber: "",
    emergencyContactName: "",
    emergencyContactPhone: "",
    patientCode: "",
  });

  const [errors, setErrors] = useState({});
  const [snackMessage, setSnackMessage] = useState("");  // Snackbar message
  const [snackOpen, setSnackOpen] = useState(false); // Snackbar open state

  useEffect(() => {
    if (editing) setForm((f) => ({ ...f, ...editing }));
  }, [editing]);

  const validate = () => {
    const e = {};

    // Full Name validation
    if (!form.fullName?.trim()) e.fullName = "Full Name is required.";

    // Gender validation
    if (!form.gender) e.gender = "Gender is required.";

    // Phone Number validation (must be 10 digits)
    if (!form.phoneNumber?.trim()) e.phoneNumber = "Phone Number is required.";
    else if (!/^\d{10}$/.test(form.phoneNumber)) e.phoneNumber = "Phone Number must be exactly 10 digits.";

    // Email validation (proper format)
    if (form.email && !/\S+@\S+\.\S+/.test(form.email)) e.email = "Email format is invalid.";

    // Date of Birth validation
    if (!form.dateOfBirth) e.dateOfBirth = "Date of Birth is required.";

    // National ID validation (must be 12 digits)
    if (!form.identityNumber?.trim()) e.identityNumber = "National ID is required.";
    else if (!/^\d{12}$/.test(form.identityNumber)) e.identityNumber = "National ID must be exactly 12 digits.";

    // Emergency Contact Phone validation (must be 10 digits)
    if (!form.emergencyContactPhone?.trim()) e.emergencyContactPhone = "Emergency Contact Phone is required.";
    else if (!/^\d{10}$/.test(form.emergencyContactPhone)) e.emergencyContactPhone = "Emergency Contact Phone must be exactly 10 digits.";

    setErrors(e);
    return !Object.keys(e).length;
  };

  const submit = async () => {
    if (!validate()) return;

    const payload = {
      ...form,
      patientCode: form.patientCode?.trim() === "" ? null : form.patientCode,
    };

    try {
      if (editing?.id) {
        await patientService.update(editing.id, payload);
        setSnackMessage("Patient updated successfully!");  // Cập nhật thông báo
      } else {
        await patientService.create(payload);
        setSnackMessage("Patient created successfully!");  // Cập nhật thông báo
      }

      setSnackOpen(true);  // Mở snackbar

      // Tự động đóng snackbar sau 5 giây
      setTimeout(() => {
        setSnackOpen(false);  // Đóng snackbar sau 5 giây
      }, 5000);

      onSaved?.();
    } catch (err) {
      console.error("Error submitting patient:", err);
      const errorMsg = err.response?.data?.message || "System error (500). Please check if Email or Phone Number is duplicated.";
      alert(errorMsg);
    }
  };

  return (
    <Box sx={{ mt: 1 }}>
      <Grid container spacing={2}>
        {/* Full Name */}
        <Grid item xs={12} md={7}>
          <TextField
            fullWidth
            label="Full Name"
            value={form.fullName}
            error={!!errors.fullName}
            helperText={errors.fullName}
            onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))}
          />
        </Grid>

        {/* Gender */}
        <Grid item xs={12} md={5}>
          <TextField
            select
            fullWidth
            label="Gender"
            value={form.gender || ""}
            error={!!errors.gender}
            helperText={errors.gender}
            onChange={(e) => setForm((f) => ({ ...f, gender: e.target.value }))}>
            {GENDERS.map((g) => (
              <MenuItem key={g} value={g}>
                {g}
              </MenuItem>
            ))}
          </TextField>
        </Grid>

        {/* Date of Birth */}
        <Grid item xs={12} md={6}>
          <TextField
            fullWidth
            type="date"
            label="Date of Birth"
            InputLabelProps={{ shrink: true }}
            value={form.dateOfBirth || ""}
            error={!!errors.dateOfBirth}
            helperText={errors.dateOfBirth}
            onChange={(e) => setForm((f) => ({ ...f, dateOfBirth: e.target.value }))}
          />
        </Grid>

        {/* Phone */}
        <Grid item xs={12} md={6}>
          <TextField
            fullWidth
            label="Phone Number"
            error={!!errors.phoneNumber}
            helperText={errors.phoneNumber}
            value={form.phoneNumber || ""}
            onChange={(e) => setForm((f) => ({ ...f, phoneNumber: e.target.value }))}
          />
        </Grid>

        {/* Email */}
        <Grid item xs={12} md={6}>
          <TextField
            fullWidth
            label="Email"
            value={form.email || ""}
            error={!!errors.email}
            helperText={errors.email}
            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
          />
        </Grid>

        {/* Address */}
        <Grid item xs={12}>
          <TextField
            fullWidth
            label="Address"
            value={form.address || ""}
            onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
          />
        </Grid>

        {/* Identity Number */}
        <Grid item xs={12} md={6}>
          <TextField
            fullWidth
            label="National ID"
            value={form.identityNumber || ""}
            error={!!errors.identityNumber}
            helperText={errors.identityNumber}
            onChange={(e) => setForm((f) => ({ ...f, identityNumber: e.target.value }))}
          />
        </Grid>

        {/* Emergency Contact Name */}
        <Grid item xs={12} md={6}>
          <TextField
            fullWidth
            label="Emergency Contact Name"
            value={form.emergencyContactName || ""}
            onChange={(e) => setForm((f) => ({ ...f, emergencyContactName: e.target.value }))}
          />
        </Grid>

        {/* Emergency Contact Phone */}
        <Grid item xs={12} md={6}>
          <TextField
            fullWidth
            label="Emergency Contact Phone"
            value={form.emergencyContactPhone || ""}
            error={!!errors.emergencyContactPhone}
            helperText={errors.emergencyContactPhone}
            onChange={(e) => setForm((f) => ({ ...f, emergencyContactPhone: e.target.value }))}
          />
        </Grid>
      </Grid>

      {/* Buttons */}
      <Box mt={2} display="flex" gap={1}>
        <Button variant="contained" onClick={submit}>
          {editing?.id ? "Update" : "Create"}
        </Button>
        <Button onClick={onCancel}>Cancel</Button>
      </Box>

      {/* Success Snackbar */}
      <Snackbar
      open={snackOpen}
      onClose={() => setSnackOpen(false)} // Đảm bảo người dùng có thể đóng thủ công
      anchorOrigin={{ vertical: "top", horizontal: "right" }}
    >
      <Alert onClose={() => setSnackOpen(false)} severity="success" sx={{ width: "100%" }}>
        {snackMessage}
      </Alert>
    </Snackbar>
  </Box>
  );
}
