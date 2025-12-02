import React, { useState } from "react";
import {Alert, Box, Button, Container, TextField, Typography, Snackbar, Paper} from "@mui/material";
import { changePassword } from "../services/userService";
import { getToken, removeToken } from "../services/sessionService";
import { useNavigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode";

export default function ChangePasswordPage() {
    const navigate = useNavigate();

    const [form, setForm] = useState({
        oldPassword: "",
        newPassword: "",
        confirmPassword: "",
    });

    const [message, setMessage] = useState("");
    const [severity, setSeverity] = useState("error");
    const [open, setOpen] = useState(false);

    const [loading, setLoading] = useState(false);
    const showMessage = (msg, sev = "error") => {
        setMessage(msg);
        setSeverity(sev);
        setOpen(true);
    };

    const handleClose = () => {
        setOpen(false);
    };

    const handleSubmit = async () => {
        if (form.newPassword !== form.confirmPassword) {
            showMessage("New password and confirmation do not match!", "error");
            return;
        }
        setLoading(true);
        try {
            const token = getToken();
            if (!token) {
                showMessage("Token not found. Please log in again!", "error");
                return navigate("/login");
            }

            const decoded = jwtDecode(token);
            const userId = decoded?.user_id;

            if (!userId) {
                showMessage("Cannot determine userId from token!", "error");
                return;
            }

            const payload = {
                oldPassword: form.oldPassword,
                newPassword: form.newPassword,
                confirmNewPassword: form.confirmPassword,
            };

            const res = await changePassword(userId, payload);
            const data = res.data;

            const apiMessage = data.message || "No message from server";

            if (data.code === 0) {
                showMessage(apiMessage, "success");
                setTimeout(() => {
                    removeToken();
                    navigate("/login");
                }, 1200);
            } else {
                showMessage(apiMessage, "error");
            }

        } catch (err) {
            const apiMessage = err?.response?.data?.message || "System error!";
            showMessage(apiMessage, "error");
        } finally {
        setLoading(false); // ✅ stop loading
    }
    };

    return (
        <Container maxWidth="sm" sx={{ mt: 10 }}>
            <Typography variant="h4" fontWeight="bold" mb={2}>
                Change Password
            </Typography>

            <Box display="flex" flexDirection="column" gap={2}>
                <TextField
                    label="Old Password"
                    type="password"
                    value={form.oldPassword}
                    onChange={(e) => setForm({ ...form, oldPassword: e.target.value })}
                    fullWidth
                />

                <TextField
                    label="New Password"
                    type="password"
                    value={form.newPassword}
                    onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
                    fullWidth
                />

                <TextField
                    label="Confirm Password"
                    type="password"
                    value={form.confirmPassword}
                    onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                    fullWidth
                />

                <Button variant="contained" onClick={handleSubmit} sx={{ mt: 1 }}>
                    Save
                </Button>
            </Box>

            <Snackbar
                open={open}
                autoHideDuration={3000}
                onClose={handleClose}
                anchorOrigin={{ vertical: "top", horizontal: "right" }}
            >
                <Alert onClose={handleClose} severity={severity} sx={{ width: "100%" }}>
                    {message}
                </Alert>
            </Snackbar>
            {loading && (
                <Box
                    sx={{
                        position: "fixed",
                        top: 0,
                        left: 0,
                        width: "100%",
                        height: "100%",
                        backgroundColor: "rgba(0,0,0,0.3)",
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                        zIndex: 2000
                    }}
                >
                    <Paper
                        elevation={6}
                        sx={{
                            p: 3,
                            borderRadius: 3,
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            bgcolor: "#fff"
                        }}
                    >
                        <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                            Processing...
                        </Typography>
                        <Box className="loader" />
                    </Paper>
                </Box>
            )}
        </Container>
    );
}
