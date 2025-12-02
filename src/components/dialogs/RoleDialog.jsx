import React, { useEffect } from "react";
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    Button,
    Typography,
    FormGroup,
    FormControlLabel,
    Checkbox,
} from "@mui/material";

export default function RoleDialog({
                                       open,
                                       onClose,
                                       mode,
                                       data,
                                       setData,
                                       permissions,
                                       onSave,
                                   }) {
    // ✅ Reset form khi mở "Add"
    useEffect(() => {
        if (open && mode === "add") {
            setData({
                roleCode: "",
                roleName: "",
                roleDescription: "",
                permissions: [],
            });
        }
    }, [open, mode, setData]);

    // ✅ Kiểm tra checkbox đã chọn
    const isChecked = (permissionName) => {
        if (!data.permissions) return false;
        return data.permissions.some(
            (p) => p === permissionName || p.permissionName === permissionName
        );
    };

    // ✅ Khi thay đổi checkbox
    const handlePermissionChange = (permissionName, checked) => {
        let updated;
        if (checked) {
            updated = [...(data.permissions || []), permissionName];
        } else {
            updated = (data.permissions || []).filter(
                (p) => (p.permissionName || p) !== permissionName
            );
        }
        setData({ ...data, permissions: updated });
    };

    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
            <DialogTitle>
                {mode === "add" ? "Add Role" : "Edit Role"}
            </DialogTitle>

            <DialogContent>
                <TextField
                    fullWidth
                    label="Role Name"
                    sx={{ my: 1 }}
                    value={data.roleName || ""}
                    onChange={(e) =>
                        setData({ ...data, roleName: e.target.value })
                    }
                />

                <TextField
                    fullWidth
                    label="Role Code"
                    sx={{ my: 1 }}
                    value={data.roleCode || ""}
                    onChange={(e) =>
                        setData({ ...data, roleCode: e.target.value })
                    }
                />

                <TextField
                    fullWidth
                    label="Description"
                    sx={{ my: 1 }}
                    value={data.roleDescription || ""}
                    onChange={(e) =>
                        setData({
                            ...data,
                            roleDescription: e.target.value,
                        })
                    }
                />

                <Typography sx={{ mt: 2, mb: 1, fontWeight: "bold" }}>
                    Permissions:
                </Typography>

                {permissions && permissions.length > 0 ? (
                    <FormGroup>
                        {permissions.map((p, index) => (
                            <FormControlLabel
                                key={p.permissionName || index}
                                control={
                                    <Checkbox
                                        checked={isChecked(p.permissionName)}
                                        onChange={(e) =>
                                            handlePermissionChange(
                                                p.permissionName,
                                                e.target.checked
                                            )
                                        }
                                    />
                                }
                                label={p.displayName || p.permissionName} // dùng displayName hiển thị
                            />
                        ))}
                    </FormGroup>
                ) : (
                    <Typography color="text.secondary">
                        No permissions available.
                    </Typography>
                )}

            </DialogContent>

            <DialogActions>
                <Button onClick={onClose}>Cancel</Button>
                <Button variant="contained" onClick={onSave}>
                    {mode === "add" ? "Add" : "Save"}
                </Button>
            </DialogActions>
        </Dialog>
    );
}
