import React, { useEffect } from "react";
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
    Grid,
    MenuItem,
} from "@mui/material";

export default function UserDialog({
                                       open,
                                       onClose,
                                       data,
                                       setData,
                                       role,
                                       onSave,
                                       title = "User Dialog",
                                       isEdit = false,
                                   }) {
    useEffect(() => {
        if (open && typeof setData === "function" && !isEdit) {
            // Chỉ gán default role khi create, edit thì giữ nguyên role cũ
            setData(prev => ({
                ...prev,
                role: prev?.role || (role?.[0]?.roleId || ""), // default chọn role đầu tiên
            }));
        }
    }, [open, setData, role, isEdit]);
    const handleChange = (field, value) => {
        if (typeof setData !== "function") return;
        setData((prev) => ({ ...prev, [field]: value }));
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
            <DialogTitle>{title}</DialogTitle>
            <DialogContent dividers>
                <Grid container spacing={2}>
                    {/* Left column */}
                    <Grid item xs={12} sm={6}>
                        <TextField
                            fullWidth
                            margin="dense"
                            label="Full Name"
                            value={data?.fullName || ""}
                            onChange={(e) => handleChange("fullName", e.target.value)}
                        />
                        <TextField
                            fullWidth
                            margin="dense"
                            label="Phone Number"
                            value={data?.phone || ""}
                            onChange={(e) => handleChange("phone", e.target.value)}
                        />
                        <TextField
                            fullWidth
                            margin="dense"
                            type="date"
                            label="Date of Birth"
                            InputLabelProps={{ shrink: true }}
                            value={data?.dob || ""}
                            onChange={(e) => handleChange("dob", e.target.value)}
                        />
                        <TextField
                            fullWidth
                            select
                            margin="dense"
                            label="Gender"
                            value={
                                data?.gender === true
                                    ? "MALE"
                                    : data?.gender === false
                                        ? "FEMALE"
                                        : ""
                            }
                            onChange={(e) =>
                                handleChange("gender", e.target.value === "MALE")
                            }
                        >
                            <MenuItem value="MALE">Male</MenuItem>
                            <MenuItem value="FEMALE">Female</MenuItem>
                        </TextField>
                    </Grid>

                    {/* Right column */}
                    <Grid item xs={12} sm={6}>
                        <TextField
                            fullWidth
                            margin="dense"
                            label="Email"
                            value={data?.email || ""}
                            onChange={(e) => handleChange("email", e.target.value)}
                        />
                        <TextField
                            fullWidth
                            margin="dense"
                            label="Identify Number"
                            value={data?.identifyNumber || ""}
                            onChange={(e) => handleChange("identifyNumber", e.target.value)}
                        />
                        <TextField
                            fullWidth
                            margin="dense"
                            label="Address"
                            value={data?.address || ""}
                            onChange={(e) => handleChange("address", e.target.value)}
                        />
                        <TextField
                            select
                            label="Role"
                            margin="dense"
                            value={data?.role || ""}  // chỉ dùng role
                            onChange={(e) => setData({ ...data, role: e.target.value })}  // update role
                            fullWidth
                        >
                            {(role || []).map((r) => (
                                <MenuItem key={r.roleId} value={r.roleId}>
                                    {r.roleName}
                                </MenuItem>
                            ))}
                        </TextField>
                    </Grid>
                </Grid>
            </DialogContent>

            <DialogActions sx={{ justifyContent: "space-between", px: 3, py: 2 }}>
                <Button onClick={onClose} color="secondary">
                    Cancel
                </Button>
                <Button variant="contained" onClick={onSave}>
                    {isEdit ? "Save Changes" : "Create"}
                </Button>
            </DialogActions>
        </Dialog>
    );
}
