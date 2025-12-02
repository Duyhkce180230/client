import React, { useEffect, useState } from "react";
import {
    Box, Button, Typography, Snackbar, Alert, Table, TableBody,
    TableCell, TableContainer, TableHead, TableRow, Paper, TextField, Tabs, Tab
} from "@mui/material";

import UserDialog from "../components/dialogs/UserDialog";
import RoleDialog from "../components/dialogs/RoleDialog";
import UserDetailDialog from "../components/dialogs/UserDetailDialog";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import VisibilityIcon from "@mui/icons-material/Visibility";

import Header from "../components/header/Header";
    import "../css/Global.css";

import { getMyInfo, getUsers, updateUser, deleteUser, createUser } from "../services/userService";
import { getRole, createRole, updateRole, deleteRole } from "../services/roleService";
import { getPermissions } from "../services/permissionService";

export default function AdminPage() {
    const [users, setUsers] = useState([]);
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [searchUser, setSearchUser] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");

    const [role, setRoles] = useState([]);
    const [permissions, setPermissions] = useState([]);
    const [searchRole, setSearchRole] = useState("");
    const [searchPermission, setSearchPermission] = useState("");
    const [selectedUser, setSelectedUser] = useState(null);

    const [openDialog, setOpenDialog] = useState(null);
    const [editData, setEditData] = useState(null);
    const [message, setMessage] = useState("");
    const [type, setType] = useState("success");

    const [currentUser, setCurrentUser] = useState(null);
    const [loading, setLoading] = useState(false);


    const [newUser, setNewUser] = useState({
        password: "", fullName: "", email: "", phone: "", identifyNumber: "",
        gender: "", dob: "", address: "", roleId: "",
    });

    const [newRole, setNewRole] = useState({
        roleName: "", roleCode: "", roleDescription: "", permissions: [],
    });

    const [activeTab, setActiveTab] = useState(0);

    const showMessage = (msg, severity = "success") => {
        setMessage(msg);
        setType(severity);
    };

    const handleCloseDialog = () => {
        setOpenDialog(null);
        setEditData(null);
        setNewRole({ roleName: "", roleCode: "", roleDescription: "", permissions: [] });
    };

    // ==================== FETCH CURRENT USER ====================
    useEffect(() => {
        async function fetchMyInfo() {
            try {
                const res = await getMyInfo();
                setCurrentUser(res.data.result);
            } catch (err) {
                console.error("Failed to fetch user info", err);
            }
        }
        fetchMyInfo();
    }, []);

    // ==================== DEBOUNCE SEARCH USERS ====================
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(searchUser);
            setPage(0); // reset page khi search mới
        }, 2000);
        return () => clearTimeout(timer);
    }, [searchUser]);

    // ==================== FETCH USERS ====================
    const fetchUsersData = async (page, search = "") => {
        try {
            const res = await getUsers(page, 5, search);
            setUsers(res.data.content);
            setTotalPages(res.data.totalPages);
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        fetchUsersData(page, debouncedSearch);
    }, [page, debouncedSearch]);

    // ==================== FETCH ROLES & PERMISSIONS ====================
    const fetchData = async () => {
        try {
            const [rRes, pRes] = await Promise.all([getRole(), getPermissions()]);
            setRoles(rRes.data.result || []);
            setPermissions(pRes.data.result || []);
        } catch (err) {
            showMessage("Failed to load data: " + err.message, "error");
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    // ==================== USER HANDLERS ====================
    const handleAddUser = async () => {
        setLoading(true);
        try {
            const res = await createUser(newUser);
            showMessage(res?.data?.message || "User created successfully", "success");
            setNewUser({ password: "", fullName: "", email: "", phone: "", identifyNumber: "", gender: "", dob: "", address: "", role: "" });
            handleCloseDialog();
            fetchUsersData(page, debouncedSearch);
        } catch (err) {
            showMessage(err?.response?.data?.message || "Failed to create user", "error");
        } finally {
            setLoading(false);
        }
    };

    const handleEditUser = async () => {
        setLoading(true);
        try {
            const payload = {
                fullName: editData.fullName,
                email: editData.email,
                phone: editData.phone,
                identifyNumber: editData.identifyNumber,
                gender: editData.gender,
                dob: editData.dob,
                address: editData.address,
                role: editData.role,
            };
            const res = await updateUser(editData.userId, payload);
            showMessage(res?.data?.message || "User updated successfully", "success");
            handleCloseDialog();
            fetchUsersData(page, debouncedSearch);
        } catch (err) {
            showMessage(err?.response?.data?.message || "Failed to update user", "error");
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteUser = async (id) => {

        if (!window.confirm("Are you sure you want to delete this user?")) return;
        setLoading(true);
        try {
            const res = await deleteUser(id);
            showMessage(res?.data?.message || "User deleted successfully", "success");
            fetchUsersData(page, debouncedSearch);
        } catch (err) {
            showMessage(err?.response?.data?.message || "Failed to delete user", "error");
        } finally {
            setLoading(false);
        }
    };

    // ==================== ROLE HANDLERS ====================
    const handleAddRole = async () => {
        setLoading(true);
        try {
            const payload = { ...newRole };
            const res = await createRole(payload);
            showMessage(res?.data?.message || "Role created successfully", "success");
            handleCloseDialog();
            fetchData();
        } catch (err) {
            showMessage(err?.response?.data?.message || "Failed to create role", "error");
        } finally {
            setLoading(false);
        }
    };

    const handleEditRole = async () => {
        setLoading(true);
        try {
            const payload = { ...editData };
            const res = await updateRole(editData.roleId, payload);
            showMessage(res?.data?.message || "Role updated successfully", "success");
            handleCloseDialog();
            fetchData();
        } catch (err) {
            showMessage(err?.response?.data?.message || "Failed to update role", "error");
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteRole = async (id) => {
        if (!window.confirm("Are you sure you want to delete this role?")) return;
        setLoading(true);
        try {
            const res = await deleteRole(id);
            showMessage(res?.data?.message || "Role deleted successfully", "success");
            fetchData();
        } catch (err) {
            showMessage(err?.response?.data?.message || "Failed to delete role", "error");
        } finally {
            setLoading(false);
        }
    };

    // ==================== FILTER ROLES & PERMISSIONS ====================
    const filteredRoles = role.filter(r =>
        r.roleName?.toLowerCase().includes(searchRole.toLowerCase()) ||
        r.roleDescription?.toLowerCase().includes(searchRole.toLowerCase())
    );

    const filteredPermissions = permissions.filter(p =>
        (p.displayName || p.permissionName)?.toLowerCase().includes(searchPermission.toLowerCase())
    );

    // ==================== RENDER ====================
    return (
        <>
            <Header />
            <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "#f4f6f8", mt: "60px" }}>
                {/* Sidebar */}
                <Paper elevation={4} sx={{ width: 200, p: 2, bgcolor: "#fff", borderRadius: 0, pt: "60px" }}>
                    <Typography variant="h6" sx={{ mb: 2, fontWeight: 700, textAlign: "center", color: "primary.main" }}>
                        Admin Menu
                    </Typography>
                    <Tabs
                        orientation="vertical"
                        value={activeTab}
                        onChange={(e, newValue) => setActiveTab(newValue)}
                        textColor="primary"
                        indicatorColor="primary"
                        sx={{
                            "& .MuiTab-root": { fontWeight: 600, textAlign: "left", mb: 1 },
                            "& .Mui-selected": { color: "#1976d2 !important" },
                        }}
                    >
                        <Tab label="Users" />
                        <Tab label="Roles" />
                        <Tab label="Permissions" />
                    </Tabs>
                </Paper>

                {/* Main Content */}
                <Box sx={{ flex: 1, p: 2, overflowY: "auto" }}>
                    <Paper elevation={4} sx={{ p: 4, borderRadius: 4, background: "#fff" }}>
                        {currentUser && (currentUser.isFirstLogin === null || currentUser.isFirstLogin === true) && (
                            <Alert severity="warning" sx={{ mb: 3 }}>
                                You must change your password because this is your first login.
                            </Alert>
                        )}

                        <Typography variant="h4" gutterBottom sx={{ fontWeight: 700, mb: 3, textAlign: "center", color: "primary.main" }}>
                            Admin Management
                        </Typography>

                        {/* ========== USERS TAB ========== */}
                        {activeTab === 0 && (
                            <Box>
                                <Box sx={{ display: "flex", justifyContent: "space-between", mb: 3, alignItems: "center" }}>
                                    <TextField
                                        label="Search user..."
                                        variant="outlined"
                                        size="small"
                                        value={searchUser}
                                        onChange={(e) => setSearchUser(e.target.value)}
                                        sx={{ width: "40%", bgcolor: "#fafafa", borderRadius: 2 }}
                                    />
                                    <Button
                                        size="small"
                                        variant="outlined"
                                        startIcon={<AddIcon />}
                                        sx={{
                                            borderRadius: 2,
                                            textTransform: "none",
                                            color: "#1976d2",       // màu xanh info
                                            borderColor: "#1976d2",
                                            fontWeight: 600,
                                            px: 2.5,
                                            "&:hover": {
                                                borderColor: "#115293",
                                                backgroundColor: "rgba(25, 118, 210, 0.1)",
                                            },
                                        }}
                                        onClick={() => setOpenDialog("addUser")}
                                    >
                                        Create User
                                    </Button>

                                </Box>

                                <TableContainer component={Paper} elevation={2}>
                                    <Table>
                                        <TableHead sx={{ bgcolor: "#5494d4" }}>
                                            <TableRow>
                                                <TableCell><b>Username</b></TableCell>
                                                <TableCell><b>Email</b></TableCell>
                                                <TableCell><b>Phone</b></TableCell>
                                                <TableCell><b>Roles</b></TableCell>
                                                <TableCell align="center"><b>Actions</b></TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {users.map((u, i) => (
                                                <TableRow key={u.userId || i} hover sx={{ "&:hover": { backgroundColor: "#f3e5f5" } }}>
                                                    <TableCell>{u.username}</TableCell>
                                                    <TableCell>{u.email}</TableCell>
                                                    <TableCell>{u.phone}</TableCell>
                                                    <TableCell>{u.role?.roleName || ""}</TableCell>
                                                    <TableCell align="center">
                                                        <Box sx={{ display: "flex", gap: 1, justifyContent: "center" }}>
                                                            <Button size="small" variant="outlined" startIcon={<VisibilityIcon />} color="info" sx={{ borderRadius: 2, textTransform: "none" }} onClick={() => setSelectedUser(u)}>View</Button>
                                                            <Button
                                                                size="small"
                                                                variant="outlined"
                                                                startIcon={<EditIcon />}
                                                                sx={{
                                                                    borderRadius: 2,
                                                                    textTransform: "none",
                                                                    borderColor: "#fbc02d",
                                                                    color: "#fbc02d",
                                                                    "&:hover": {
                                                                        borderColor: "#f9a825",
                                                                        backgroundColor: "rgba(251, 192, 45, 0.1)",
                                                                    },
                                                                }}
                                                                onClick={() => {
                                                                    setEditData({
                                                                        ...u,
                                                                        role: u.role?.roleId || "",
                                                                    });
                                                                    setOpenDialog("editUser");
                                                                }}
                                                            >
                                                                Edit
                                                            </Button>

                                                            <Button size="small" variant="contained" startIcon={<DeleteIcon />} color="error" sx={{ borderRadius: 2, textTransform: "none" }} onClick={() => handleDeleteUser(u.userId)}>Delete</Button>
                                                        </Box>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </TableContainer>

                                {/* Pagination */}
                                <Box sx={{ display: "flex", justifyContent: "center", mt: 2, gap: 2 }}>
                                    <Button
                                        size="small"
                                        variant="outlined"
                                        disabled={page === 0}
                                        onClick={() => setPage(prev => Math.max(prev - 1, 0))}
                                        sx={{
                                            borderRadius: 2,
                                            textTransform: "none",
                                            color: "#1976d2",
                                            borderColor: "#1976d2",
                                            "&:disabled": {
                                                color: "rgba(0,0,0,0.26)",
                                                borderColor: "rgba(0,0,0,0.12)",
                                            },
                                            "&:hover": {
                                                borderColor: "#115293",
                                                backgroundColor: "rgba(25, 118, 210, 0.1)",
                                            },
                                        }}
                                    >
                                        Previous
                                    </Button>

                                    <Typography sx={{ display: "flex", alignItems: "center", mx: 1 }}>
                                        Page {page + 1} / {totalPages}
                                    </Typography>

                                    <Button
                                        size="small"
                                        variant="outlined"
                                        disabled={page + 1 >= totalPages}
                                        onClick={() => setPage(prev => Math.min(prev + 1, totalPages - 1))}
                                        sx={{
                                            borderRadius: 2,
                                            textTransform: "none",
                                            color: "#1976d2",
                                            borderColor: "#1976d2",
                                            "&:disabled": {
                                                color: "rgba(0,0,0,0.26)",
                                                borderColor: "rgba(0,0,0,0.12)",
                                            },
                                            "&:hover": {
                                                borderColor: "#115293",
                                                backgroundColor: "rgba(25, 118, 210, 0.1)",
                                            },
                                        }}
                                    >
                                        Next
                                    </Button>

                                </Box>
                            </Box>
                        )}

                        {/* ========== ROLES TAB ========== */}
                        {activeTab === 1 && (
                            <Box>
                                <Box sx={{ display: "flex", justifyContent: "space-between", mb: 3, alignItems: "center" }}>
                                    <TextField
                                        label="🔍 Search role..."
                                        variant="outlined"
                                        size="small"
                                        value={searchRole}
                                        onChange={(e) => setSearchRole(e.target.value)}
                                        sx={{ width: "40%", bgcolor: "#fafafa", borderRadius: 2 }}
                                    />
                                    <Button
                                        size="small"
                                        variant="outlined"
                                        startIcon={<AddIcon />}
                                        sx={{
                                            borderRadius: 2,
                                            textTransform: "none",
                                            color: "#1976d2",          // màu xanh info giống Create User
                                            borderColor: "#1976d2",
                                            fontWeight: 600,
                                            px: 2.5,
                                            "&:hover": {
                                                borderColor: "#115293",
                                                backgroundColor: "rgba(25, 118, 210, 0.1)",
                                            },
                                        }}
                                        onClick={() => setOpenDialog("addRole")}
                                    >
                                        Add Role
                                    </Button>

                                </Box>
                                <TableContainer component={Paper} elevation={2}>
                                    <Table>
                                        <TableHead sx={{ bgcolor: "#5494d4" }}>
                                            <TableRow>
                                                <TableCell><b>Role Name</b></TableCell>
                                                <TableCell><b>Role Code</b></TableCell>
                                                <TableCell><b>Description</b></TableCell>
                                                <TableCell><b>Permissions</b></TableCell>
                                                <TableCell align="center"><b>Actions</b></TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {filteredRoles.map((r, i) => (  // <- Dùng filteredRoles
                                                <TableRow key={r.roleId || i} hover sx={{ "&:hover": { backgroundColor: "#f3e5f5" } }}>
                                                    <TableCell>{r.roleName}</TableCell>
                                                    <TableCell>{r.roleCode}</TableCell>
                                                    <TableCell>{r.roleDescription}</TableCell>
                                                    <TableCell>{(r.permissions || []).map(code => permissions.find(p => p.permissionName === code)?.displayName || code).join(", ")}</TableCell>
                                                    <TableCell align="center">
                                                        <Box sx={{ display: "flex", gap: 1, justifyContent: "center" }}>
                                                            <Button
                                                                size="small"
                                                                variant="outlined"
                                                                startIcon={<EditIcon />}
                                                                sx={{
                                                                    borderRadius: 2,
                                                                    textTransform: "none",
                                                                    borderColor: "#fbc02d",   // vàng giống bảng User
                                                                    color: "#fbc02d",
                                                                    "&:hover": {
                                                                        borderColor: "#f9a825",
                                                                        backgroundColor: "rgba(251, 192, 45, 0.1)",
                                                                    },
                                                                }}
                                                                onClick={() => { setEditData(r); setOpenDialog("editRole"); }}
                                                            >
                                                                Edit
                                                            </Button>

                                                            <Button
                                                                size="small"
                                                                variant="contained"
                                                                startIcon={<DeleteIcon />}
                                                                color="error"
                                                                sx={{
                                                                    borderRadius: 2,
                                                                    textTransform: "none",
                                                                }}
                                                                onClick={() => handleDeleteRole(r.roleId)}
                                                            >
                                                                Delete
                                                            </Button>
                                                        </Box>

                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </TableContainer>
                            </Box>
                        )}

                        {/* ========== PERMISSIONS TAB ========== */}
                        {activeTab === 2 && (
                            <Box>
                                <TextField
                                    label="🔍 Search permission..."
                                    variant="outlined"
                                    size="small"
                                    value={searchPermission}
                                    onChange={(e) => setSearchPermission(e.target.value)}
                                    sx={{ mb: 3, width: "40%", bgcolor: "#fafafa", borderRadius: 2 }}
                                />
                                <TableContainer component={Paper} elevation={2}>
                                    <Table>
                                        <TableHead sx={{ bgcolor: "#5494d4" }}>
                                            <TableRow>
                                                <TableCell><b>Permission Name</b></TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {filteredPermissions.map((p, i) => (  // <- Dùng filteredPermissions
                                                <TableRow key={i} hover sx={{ "&:hover": { backgroundColor: "#f3e5f5" } }}>
                                                    <TableCell>{p.displayName || p.permissionName}</TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </TableContainer>
                            </Box>
                        )}

                    </Paper>

                    {/* Dialogs */}
                    <UserDialog
                        open={openDialog === "addUser"}
                        onClose={handleCloseDialog}
                        data={newUser}
                        setData={setNewUser}
                        role={role}
                        onSave={handleAddUser}
                        title="Create New User"
                    />
                    <UserDialog open={openDialog === "editUser"} onClose={handleCloseDialog} data={editData} setData={setEditData} role={role} onSave={handleEditUser} isEdit title="Edit User Information" />
                    <UserDetailDialog open={!!selectedUser} onClose={() => setSelectedUser(null)} user={selectedUser} />
                    <RoleDialog open={openDialog === "addRole" || openDialog === "editRole"} onClose={handleCloseDialog} mode={openDialog === "addRole" ? "add" : "edit"} data={openDialog === "addRole" ? newRole : editData || {}} setData={openDialog === "addRole" ? setNewRole : setEditData} permissions={permissions} onSave={openDialog === "addRole" ? handleAddRole : handleEditRole} />

                    {/* Snackbar */}
                    <Snackbar open={!!message} autoHideDuration={3000} onClose={() => setMessage("")} anchorOrigin={{ vertical: "top", horizontal: "right" }}>
                        <Alert severity={type} onClose={() => setMessage("")}>{message}</Alert>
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

                </Box>
            </Box>
        </>

    );
}
