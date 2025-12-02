import React from "react";
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    Button
} from "@mui/material";

export default function PermissionDialog({
                                             open,
                                             onClose,
                                             mode,
                                             data,
                                             setData,
                                             onSave
                                         }) {
    return (
        <Dialog open={open} onClose={onClose}>
            <DialogTitle>{mode === "add" ? "Add Permission" : "Edit Permission"}</DialogTitle>
            <DialogContent>
                <TextField
                    fullWidth
                    label="Permission Name"
                    sx={{ my: 1 }}
                    value={data.permissionName}
                    onChange={(e) => setData({ ...data, permissionName: e.target.value })}
                />
                <TextField
                    fullWidth
                    label="Description"
                    sx={{ my: 1 }}
                    value={data.permissionDescription}
                    onChange={(e) =>
                        setData({ ...data, permissionDescription: e.target.value })
                    }
                />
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
