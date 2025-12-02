import React, { useEffect, useState } from "react";
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Typography, Box, Chip, Divider } from "@mui/material";
import { getPermissions } from "../../services/permissionService";

export default function UserDetailDialog({ open, onClose, user }) {
    const [permissionsList, setPermissionsList] = useState([]);

    // Fetch global permissions để map displayName
    useEffect(() => {
        if (!open) return;
        async function fetchPermissions() {
            try {
                const res = await getPermissions();
                setPermissionsList(res.data.result || []);
            } catch (err) {
                console.error("Failed to fetch permissions", err);
            }
        }
        fetchPermissions();
    }, [open]);

    if (!user) return null;

    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
            <DialogTitle>User Details</DialogTitle>
            <DialogContent dividers>
                {/* ==== Thông tin cơ bản ==== */}
                <Typography variant="subtitle1"><b>Username:</b> {user.username}</Typography>
                <Typography variant="subtitle1"><b>Email:</b> {user.email}</Typography>
                <Typography variant="subtitle1"><b>Phone:</b> {user.phone}</Typography>
                <Typography variant="subtitle1"><b>Full Name:</b> {user.fullName}</Typography>
                <Typography variant="subtitle1"><b>Date of Birth:</b> {user.dob}</Typography>
                <Typography variant="subtitle1"><b>Gender:</b> {user.gender ? "Male" : "Female"}</Typography>
                <Typography variant="subtitle1"><b>Address:</b> {user.address}</Typography>
                <Typography variant="subtitle1"><b>ID Number:</b> {user.identifyNumber}</Typography>

                <Divider sx={{ my: 2 }} />

                {/* ==== Role & Permissions ==== */}
                <Typography variant="subtitle1"><b>Role:</b> {user.role?.roleName}</Typography>
                <Typography variant="subtitle1" sx={{ mt: 1 }}><b>Permissions:</b></Typography>
                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mt: 1 }}>
                    {(user.role?.permissions || []).map((code, i) => {
                        const perm = permissionsList.find(p => p.permissionName === code);
                        return (
                            <Chip
                                key={i}
                                label={perm?.displayName || code}
                                size="small"
                                sx={{
                                    bgcolor: "rgba(103,58,183,0.08)",
                                    border: "1px solid rgba(103,58,183,0.12)",
                                    color: "primary.dark",
                                    fontWeight: 600,
                                }}
                            />
                        );
                    })}
                </Box>
            </DialogContent>

            <DialogActions>
                <Button onClick={onClose} variant="outlined">Close</Button>
            </DialogActions>
        </Dialog>
    );
}
