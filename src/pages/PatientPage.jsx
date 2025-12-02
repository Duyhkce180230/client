// src/pages/PatientPage.jsx

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Badge,
  Box,
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  Stack,
  TextField,
  Toolbar,
  Tooltip,
  Typography,
  Chip,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import DeleteSweepIcon from "@mui/icons-material/DeleteSweep";
import { DataGrid } from "@mui/x-data-grid";
import { useNavigate } from "react-router-dom";
import http from "../configurations/httpClient";
import { API } from "../configurations/configuration";
import PatientForm from "./PatientForm";

export default function PatientsPage() {
  const nav = useNavigate();

  const [rows, setRows] = useState([]);
  const [deletedRows, setDeletedRows] = useState([]);
  const [keyword, setKeyword] = useState("");

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(false);

  const [openTrash, setOpenTrash] = useState(false);

  const [sortModel, setSortModel] = useState([]);

  const buildSortParams = (model) => {
    if (!model || model.length === 0) return {};
    const { field, sort } = model[0] || {};
    if (!field) return {};
    return {
      sortField: field,
      sortDir: sort || "asc",
    };
  };

  // ===== LOAD PATIENTS =====
  const loadPatients = useCallback(
    async (options = {}) => {
      const kwOverride = options.keywordOverride;
      const sortModelOverride = options.sortModelOverride;

      const currentKeyword =
        kwOverride !== undefined ? kwOverride : keyword;
      const currentSortModel =
        sortModelOverride !== undefined ? sortModelOverride : sortModel;

      const sortParams = buildSortParams(currentSortModel);

      setLoading(true);
      try {
        const res = await http.get(API.PATIENT_SEARCH, {
          params: {
            keyword: currentKeyword.trim(),
            page: 0,
            size: 100,
            ...sortParams,
          },
        });

        const data = res?.data;
        const content =
          data?.result?.content ??
          data?.content ??
          (Array.isArray(data) ? data : []);

        setRows(content);
      } finally {
        setLoading(false);
      }
    },
    [keyword, sortModel]
  );

  const fetchActive = useCallback(async () => {
    await loadPatients({ keywordOverride: "" });
  }, [loadPatients]);

  const fetchDeleted = useCallback(async () => {
    const res = await http.get(`${API.PATIENTS}/deleted`);
    setDeletedRows(res?.data || []);
  }, []);

  const search = useCallback(
    async () => {
      const kw = keyword.trim();
      if (!kw) {
        await fetchActive();
        return;
      }
      await loadPatients({ keywordOverride: kw });
    },
    [keyword, fetchActive, loadPatients]
  );

  const handleDelete = useCallback(
    async (id) => {
      await http.delete(`${API.PATIENTS}/${id}`);
      await search();
      if (openTrash) await fetchDeleted();
    },
    [search, fetchDeleted, openTrash]
  );

  const handleRestore = useCallback(
    async (id) => {
      await http.put(`${API.PATIENTS}/restore/${id}`);
      await search();
      await fetchDeleted();
    },
    [search, fetchDeleted]
  );

  const openCreate = () => {
    setEditing(null);
    setDrawerOpen(true);
  };

  const openEdit = (row) => {
    setEditing(row);
    setDrawerOpen(true);
  };

  const onSaved = useCallback(
    async () => {
      setDrawerOpen(false);
      await fetchActive();  // Tải lại dữ liệu bệnh nhân sau khi tạo mới hoặc sửa đổi
      if (openTrash) await fetchDeleted();  // Nếu bạn đang ở trong chế độ "trash", tải lại các bệnh nhân đã xóa
    },
    [fetchActive, fetchDeleted, openTrash]
  );


  const handleSortChange = async (newModel) => {
    setSortModel(newModel);
    await loadPatients({
      keywordOverride: keyword.trim(),
      sortModelOverride: newModel,
    });
  };

  useEffect(() => {
    fetchActive();
  }, [fetchActive]);

  // ===== COLUMNS =====
  const commonCols = useMemo(
    () => [
      { field: "patientCode", headerName: "Patient Code", flex: 0.6, minWidth: 120 },
      { field: "fullName", headerName: "Full Name", flex: 1.1, minWidth: 160 },
      { field: "gender", headerName: "Gender", flex: 0.6, minWidth: 100 },
      {
        field: "dateOfBirth",
        headerName: "Date of Birth",
        flex: 0.8,
        minWidth: 120,
        valueGetter: (p) => p.row?.dateOfBirth || "",
      },
      { field: "phoneNumber", headerName: "Phone Number", flex: 0.8, minWidth: 120 },
      { field: "identityNumber", headerName: "National ID", flex: 0.9, minWidth: 130 },
      {
        field: "emergencyContactPhone",
        headerName: "Emergency Phone",
        flex: 0.9,
        minWidth: 140,
      },
    ],
    []
  );

  const columnsActive = useMemo(
    () => [
      ...commonCols,
      {
        field: "isDeleted",
        headerName: "Status",
        flex: 0.7,
        minWidth: 120,
        renderCell: (p) => (
          <Chip
            size="small"
            label={p.value ? "Deleted" : "Active"}
            color={p.value ? "default" : "success"}
          />
        ),
      },
      {
        field: "actions",
        headerName: "Actions",
        sortable: false,
        minWidth: 280,
        renderCell: (p) => (
          <Stack direction="row" spacing={1}>
            <Button size="small" variant="outlined" onClick={() => openEdit(p.row)}>
              Edit
            </Button>

            <Button
              size="small"
              variant="outlined"
              onClick={() => nav(`/patients/${p.row.id}`)}
            >
              Records
            </Button>

            <Button
              size="small"
              color="error"
              onClick={() => handleDelete(p.row.id)}
            >
              Delete
            </Button>
          </Stack>
        ),
      },
    ],
    [commonCols, handleDelete, nav, openEdit]
  );

  const columnsTrash = useMemo(
    () => [
      ...commonCols,
      {
        field: "actions",
        headerName: "Actions",
        sortable: false,
        minWidth: 160,
        renderCell: (p) => (
          <Stack direction="row" spacing={1}>
            <Button
              size="small"
              variant="outlined"
              onClick={() => handleRestore(p.row.id)}
            >
              Restore
            </Button>
          </Stack>
        ),
      },
    ],
    [commonCols, handleRestore]
  );

  // ===== UI =====
  const openTrashDialog = async () => {
    setOpenTrash(true);
    await fetchDeleted();
  };

  const handleSearchEnter = (e) => {
    if (e.key === "Enter") search();
  };

  return (
    <Box sx={{ mt: 10, px: 2, pb: 4 }}>
      {/* Toolbar */}
      <Stack
        direction={{ xs: "column", md: "row" }}
        spacing={1.5}
        alignItems={{ md: "center" }}
        mb={2}
      >
        <Typography variant="h5" sx={{ flexGrow: 1 }}>
          Patient Management
        </Typography>

        <Stack direction="row" spacing={1}>
          <TextField
            size="small"
            label="Search (Name/Code/Phone/Email) – Press Enter"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            onKeyDown={handleSearchEnter}
            sx={{ minWidth: 320 }}
          />

          <Button variant="contained" onClick={openCreate}>
            Add Patient
          </Button>

          <Tooltip title="Deleted Patients">
            <Badge
              color="error"
              badgeContent={deletedRows?.length || 0}
              overlap="circular"
              sx={{ "& .MuiBadge-badge": { right: -3, top: 3 } }}
            >
              <Button
                variant="outlined"
                startIcon={<DeleteSweepIcon />}
                onClick={openTrashDialog}
              >
                Trash
              </Button>
            </Badge>
          </Tooltip>
        </Stack>
      </Stack>

      {/* ACTIVE TABLE */}
      <DataGrid
        autoHeight
        loading={loading}
        rows={rows}
        columns={columnsActive}
        getRowId={(r) => r.patientId || r.id}
       pageSizeOptions={[10, 25, 50, 100]}
        initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
        sortingMode="server"
        sortModel={sortModel}
        onSortModelChange={handleSortChange}
        sx={{
          "& .MuiDataGrid-columnHeaders": {
            backgroundColor: "#eef5ff",
            fontSize: "15px",
            fontWeight: "bold",
            color: "#0a2463",
            borderBottom: "2px solid #90caf9",
          },
        }}
      />

      {/* CREATE/EDIT FORM */}
      <Dialog
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        fullWidth
        maxWidth="md"
      >
        <Toolbar sx={{ pl: 2, pr: 1 }}>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            {editing?.id ? "Update Patient" : "Add Patient"}
          </Typography>
          <IconButton onClick={() => setDrawerOpen(false)}>
            <CloseIcon />
          </IconButton>
        </Toolbar>

        <DialogContent dividers>
          <PatientForm
            editing={editing}
            onSaved={onSaved}
            onCancel={() => setDrawerOpen(false)}
          />
        </DialogContent>
      </Dialog>

      {/* TRASH DIALOG */}
      <Dialog
        open={openTrash}
        onClose={() => setOpenTrash(false)}
        fullWidth
        maxWidth="lg"
      >
        <DialogTitle>
          Deleted Patients
          <IconButton
            onClick={() => setOpenTrash(false)}
            sx={{ position: "absolute", right: 8, top: 8 }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent dividers>
          <DataGrid
            autoHeight
            rows={deletedRows}
            columns={columnsTrash}
            getRowId={(r) => r.patientId || r.id}
            pageSizeOptions={[5, 10]}
            initialState={{ pagination: { paginationModel: { pageSize: 5 } } }}
            sx={{
              "& .MuiDataGrid-columnHeaders": {
                backgroundColor: "#eef5ff",
                fontSize: "15px",
                fontWeight: "bold",
                color: "#0a2463",
                borderBottom: "2px solid #90caf9",
              },
            }}
          />
        </DialogContent>
      </Dialog>
    </Box>
  );
}
