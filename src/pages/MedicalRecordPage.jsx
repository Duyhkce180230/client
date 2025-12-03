import { useEffect, useMemo, useState } from "react";
import {
  Box,
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";

import { DataGrid } from "@mui/x-data-grid";
import { useParams } from "react-router-dom";

import medicalRecordService from "../services/medicalRecordService"; // default export
import patientService from "../services/patientService";             // default export
import RecordForm from "./RecordForm";

export default function MedicalRecordPage() {
    const { patientId: routePatientId } = useParams();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);

  const [patients, setPatients] = useState([]);
  const [patientsMap, setPatientsMap] = useState({});

  const [filters, setFilters] = useState({
    patientId: "",
    keyword: "",
  });

  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: 10,
  });

  const [rowCount, setRowCount] = useState(0);
  const [openRec, setOpenRec] = useState(false);
  const [editingRec, setEditingRec] = useState(null);

  // ====== COLUMNS (đã sửa theo MedicalRecord DTO) ======
  const columns = useMemo(
    () => [
      {
        field: "recordDate",
        headerName: "Ngày lập hồ sơ",
        minWidth: 130,
        flex: 0.8,
        valueGetter: (p) => p.row.recordDate || "",
      },
      {
        field: "patient",
        headerName: "Bệnh nhân",
        minWidth: 200,
        flex: 1,
        valueGetter: (p) =>
          p.row.patientName ||
          patientsMap[p.row.patientId] ||
          p.row.patientId,
      },
      {
        field: "recordType",
        headerName: "Loại hồ sơ",
        minWidth: 150,
        flex: 0.9,
      },
      {
        field: "medicalHistory",
        headerName: "Tiền sử bệnh",
        minWidth: 220,
        flex: 1.4,
        renderCell: (p) => (
          <span title={p.row.medicalHistory}>
            {p.row.medicalHistory && p.row.medicalHistory.length > 60
              ? p.row.medicalHistory.slice(0, 60) + "..."
              : p.row.medicalHistory}
          </span>
        ),
      },
      {
        field: "currentMedications",
        headerName: "Thuốc đang dùng",
        minWidth: 220,
        flex: 1.4,
        renderCell: (p) => (
          <span title={p.row.currentMedications}>
            {p.row.currentMedications &&
            p.row.currentMedications.length > 60
              ? p.row.currentMedications.slice(0, 60) + "..."
              : p.row.currentMedications}
          </span>
        ),
      },
      {
        field: "allergies",
        headerName: "Dị ứng",
        minWidth: 160,
        flex: 1,
        renderCell: (p) => (
          <span title={p.row.allergies}>{p.row.allergies}</span>
        ),
      },
      {
        field: "clinicalNotes",
        headerName: "Ghi chú lâm sàng",
        minWidth: 220,
        flex: 1.4,
        renderCell: (p) => (
          <span title={p.row.clinicalNotes}>
            {p.row.clinicalNotes && p.row.clinicalNotes.length > 60
              ? p.row.clinicalNotes.slice(0, 60) + "..."
              : p.row.clinicalNotes}
          </span>
        ),
      },
      {
        field: "lastTestDate",
        headerName: "Ngày xét nghiệm gần nhất",
        minWidth: 170,
        flex: 1,
        valueGetter: (p) => p.row.lastTestDate || "",
      },
      {
        field: "actions",
        headerName: "Thao tác",
        sortable: false,
        minWidth: 180,
        renderCell: (p) => (
          <Stack direction="row" spacing={1}>
            <Button
              size="small"
              variant="outlined"
              onClick={() => {
                setEditingRec(p.row);
                setOpenRec(true);
              }}
            >
              Sửa
            </Button>
            <Button
              size="small"
              color="error"
              onClick={() => handleDelete(p.row.id)}  // Gọi hàm xóa khi nhấn nút
            >
              Xoá
            </Button>
          </Stack>
        ),
      }
    ],
    [patientsMap]
  );

  // ====== LOAD DATA ======
  const fetchPatients = async () => {
    try {
      const res = await patientService.list();
      const list = res?.data ?? res?.content ?? res ?? [];
      setPatients(list);
      const map = {};
      list.forEach(
        (p) =>
          (map[p.id] =
            p.fullName || p.patientCode || `#${p.id}`)
      );
      setPatientsMap(map);
    } catch (e) {
      setPatients([]);
      setPatientsMap({});
    }
  };

  const fetchRecords = async (model) => {
    setLoading(true);
    try {
      const effectiveModel = model || paginationModel;
      const { page, pageSize } = effectiveModel;

      const params = {
        page,
        size: pageSize,
      };

      if (filters.patientId) params.patientId = filters.patientId;
      if (filters.keyword) params.keyword = filters.keyword;

      const res = await medicalRecordService.search(params);
      const data = res?.data ?? res;
      const list = data?.content ?? data ?? [];

      setRecords(list);
      setRowCount(data?.totalElements ?? list.length);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, []);

  useEffect(() => {
    const newModel = { ...paginationModel, page: 0 };
    setPaginationModel(newModel);
    fetchRecords(newModel);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.patientId, filters.keyword]);

  // ====== HANDLERS ======
  const handleDelete = async (rid) => {
    await medicalRecordService.remove(rid);
    await fetchRecords();
  };

  const onSaved = async () => {
    setOpenRec(false);
    setEditingRec(null);
    await fetchRecords();
  };

  const createNew = () => {
    // yêu cầu chọn bệnh nhân trước khi thêm mới
    if (!filters.patientId) {
      alert("Vui lòng chọn bệnh nhân trước khi thêm hồ sơ.");
      return;
    }
    setEditingRec(null);
    setOpenRec(true);
  };

  // ====== RENDER ======
  return (
    <Box>
      <Typography variant="h5" gutterBottom>
        Quản lý hồ sơ y tế
      </Typography>

      <Stack
        direction={{ xs: "column", md: "row" }}
        spacing={1.5}
        alignItems={{ md: "center" }}
        mb={2}
      >
        <TextField
          select
          size="small"
          label="Bệnh nhân"
          sx={{ minWidth: 260 }}
          value={filters.patientId}
          onChange={(e) =>
            setFilters((f) => ({ ...f, patientId: e.target.value }))
          }
        >
          <MenuItem value="">Tất cả</MenuItem>
          {patients.map((p) => (
            <MenuItem key={p.id} value={p.id}>
              {p.fullName || p.patientCode || `#${p.id}`}
            </MenuItem>
          ))}
        </TextField>

        <TextField
          size="small"
          label="Tìm (tiền sử / thuốc / ghi chú)"
          sx={{ minWidth: 320 }}
          value={filters.keyword}
          onChange={(e) =>
            setFilters((f) => ({ ...f, keyword: e.target.value }))
          }
          onKeyDown={(e) => e.key === "Enter" && fetchRecords()}
        />

        <Stack direction="row" spacing={1}>
          <Button variant="contained" onClick={fetchRecords}>
            Tìm
          </Button>
          <Button
            variant="outlined"
            onClick={() => setFilters({ patientId: "", keyword: "" })}
          >
            Reset
          </Button>
          <Button variant="contained" onClick={createNew}>
            Thêm hồ sơ
          </Button>
        </Stack>
      </Stack>

      <DataGrid
        autoHeight
        loading={loading}
        rows={records}
        columns={columns}  // ✅ dùng biến columns bạn định nghĩa ở trên
        getRowId={(r) => r.patientMedicalRecordId || r.id}  // ✅ đúng key từ backend
        paginationMode="server"
        paginationModel={paginationModel}
        onPaginationModelChange={setPaginationModel}
        rowCount={rowCount}
        pageSizeOptions={[10, 25, 50]}
        initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
        sx={{
          "& .MuiDataGrid-columnHeaders": {
            backgroundColor: "#eef5ff",
            fontSize: "15px",
            fontWeight: "bold",
            color: "#0a2463",
            borderBottom: "2px solid #90caf9",
          },
          "& .MuiDataGrid-columnHeaderTitle": {
            fontWeight: "bold",
          },
        }}
      />


      <Dialog
        open={openRec}
        onClose={() => setOpenRec(false)}
        fullWidth
        maxWidth="md"
      >
        <DialogTitle>
          {editingRec?.id ? "Cập nhật hồ sơ" : "Thêm hồ sơ"}
        </DialogTitle>
        <DialogContent>
          <RecordForm
            patientId={editingRec?.patientId || filters.patientId}
            editing={editingRec}
            onSaved={onSaved}
            onCancel={() => setOpenRec(false)}
          />
        </DialogContent>
      </Dialog>
    </Box>
  );
}
