import React, { useState } from "react";
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    Button,
    Snackbar,
    Alert,
} from "@mui/material";
import { changePassword } from "../../services/userService";
import { removeToken } from "../../services/sessionService";
import { useNavigate } from "react-router-dom";

export default function ChangePasswordDialog({ open, onClose, userId, onSuccess }) {
    const navigate = useNavigate();

    const [passwordData, setPasswordData] = useState({
        oldPass: "",
        newPass: "",
        confirmPass: "",
    });

    const [snack, setSnack] = useState({ open: false, message: "", type: "error" });

    const handleCloseSnack = () => setSnack({ ...snack, open: false });

    const showError = (msg) => setSnack({ open: true, message: msg, type: "error" });
    const showSuccess = (msg) => setSnack({ open: true, message: msg, type: "success" });

    const handleChangePassword = async () => {


        try {
            const res = await changePassword(userId, {
                oldPassword: passwordData.oldPass,
                newPassword: passwordData.newPass,
                confirmNewPassword: passwordData.confirmPass,
            });
            if (!passwordData.oldPass || !passwordData.newPass || !passwordData.confirmPass)
                return showError(res.data.message);

            if (passwordData.newPass !== passwordData.confirmPass)
                return showError(res.data.message);
            // 🟥 Backend trả code khác 0 → lỗi
            if (res.data.code !== 0) {
                return showError(res.data.message); // ✔ đúng message API
            }

            // 🟩 Thành công → hiển thị message từ API
            showSuccess(res.data.message);

            // Clear form
            setPasswordData({ oldPass: "", newPass: "", confirmPass: "" });

            onSuccess && onSuccess();
            onClose();

            // 🟩 Logout: xóa token + về login
            setTimeout(() => {
                removeToken();
                navigate("/login");
                window.location.reload();
            }, 1200);

        } catch (err) {
            const apiErrorMsg = err.response?.data?.message;

            showError(apiErrorMsg || "Lỗi khi đổi mật khẩu!");
        }
    };


    return (
        <>
            <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
                <DialogTitle>Đổi mật khẩu</DialogTitle>
                <DialogContent dividers>
                    <TextField
                        margin="dense"
                        label="Mật khẩu hiện tại"
                        type="password"
                        fullWidth
                        value={passwordData.oldPass}
                        onChange={(e) =>
                            setPasswordData({ ...passwordData, oldPass: e.target.value })
                        }
                    />
                    <TextField
                        margin="dense"
                        label="Mật khẩu mới"
                        type="password"
                        fullWidth
                        value={passwordData.newPass}
                        onChange={(e) =>
                            setPasswordData({ ...passwordData, newPass: e.target.value })
                        }
                    />
                    <TextField
                        margin="dense"
                        label="Xác nhận mật khẩu mới"
                        type="password"
                        fullWidth
                        value={passwordData.confirmPass}
                        onChange={(e) =>
                            setPasswordData({ ...passwordData, confirmPass: e.target.value })
                        }
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={onClose}>Hủy</Button>
                    <Button onClick={handleChangePassword} variant="contained" color="secondary">
                        Lưu
                    </Button>
                </DialogActions>
            </Dialog>

            <Snackbar
                open={snack.open}
                autoHideDuration={5000}
                onClose={handleCloseSnack}
                anchorOrigin={{ vertical: "top", horizontal: "right" }}
            >
                <Alert onClose={handleCloseSnack} severity={snack.type} variant="filled">
                    {snack.message}
                </Alert>
            </Snackbar>
        </>
    );
}
