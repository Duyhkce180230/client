// src/pages/TestOrderPatientsPage.jsx
import { useEffect, useMemo, useState } from "react";
import {
  Box,
  Card,
  CardContent,
  TextField,
  Typography,
  Stack,
  Button,
} from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import { useNavigate } from "react-router-dom";
// ⭐ FIXED: Đổi từ testOrderResultService thành testResultService
import testResultService from "../services/testResultService";

const formatDateTime = (value) => {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString("vi-VN");
};

export default function TestOrderPatientsPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState("");
  const [error, setError] = useState(null);
  const nav = useNavigate();

  useEffect(() => {
    let alive = true;

    const load = async () => {
      setLoading(true);
      try {
        // ⭐ FIXED: Đổi từ testOrderResultService thành testResultService
        const raw = await testResultService.listPatients({
          page: 0,
          size: 50,
        });

        // Hỗ trợ các dạng response:
        // - mảng thẳng
        // - {items:[...]}
        // - {data:[...]}
        const items = Array.isArray(raw)
          ? raw
          : raw?.data
          ? raw.data
          : raw?.items
          ? raw.items
          : [];

        const mapped = items.map((p, idx) => ({
          id: p.patientId || idx,
          patientId: p.patientId,
          totalOrders: p.totalOrders,
          lastOrderedAt: p.lastOrderedAt,
        }));
        if (!alive) return;
        setRows(mapped);
        setError(null);
      } catch (e) {
        console.error(e);
        if (!alive) return;
        setError(
          e?.message || "Không tải được danh sách bệnh nhân có xét nghiệm."
        );
      } finally {
        if (alive) setLoading(false);
      }
    };

    load();
    return () => {
      alive = false;
    };
  }, []);

  const filteredRows = useMemo(() => {
    if (!keyword) return rows;
    const kw = keyword.trim().toLowerCase();
    return rows.filter((r) =>
      r.patientId?.toLowerCase().includes(kw)
    );
  }, [rows, keyword]);

  const columns = [
    {
      field: "patientId",
      headerName: "Mã bệnh nhân",
      flex: 1,
      minWidth: 200,
    },
    {
      field: "totalOrders",
      headerName: "Số phiếu xét nghiệm",
      flex: 0.8,
      minWidth: 160,
    },
    {
      field: "lastOrderedAt",
      headerName: "Lần xét nghiệm gần nhất",
      flex: 1.1,
      minWidth: 220,
      valueFormatter: (params) => formatDateTime(params.value),
    },
    {
      field: "actions",
      headerName: "Thao tác",
      sortable: false,
      flex: 0.9,
      minWidth: 210,
      renderCell: (p) => (
        <Button
          size="small"
          variant="outlined"
          onClick={() =>
            nav(
              `/test-orders/patients/${encodeURIComponent(
                p.row.patientId
              )}/orders`
            )
          }
        >
          HỒ SƠ XÉT NGHIỆM
        </Button>
      ),
    },
  ];

  return (
    <Box sx={{ p: 2, pt: 10 }}>
      <Typography variant="h5" gutterBottom>
        Test Order Result • Danh sách bệnh nhân
      </Typography>

      <Card>
        <CardContent>
          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={2}
            alignItems={{ xs: "stretch", sm: "center" }}
            justifyContent="space-between"
            sx={{ mb: 2 }}
          >
            <TextField
              size="small"
              label="Tìm theo mã bệnh nhân"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
            />
          </Stack>

          {error && (
            <Typography color="error" variant="body2" sx={{ mb: 1 }}>
              {error}
            </Typography>
          )}

          <div style={{ height: 420, width: "100%" }}>
            <DataGrid
              rows={filteredRows}
              columns={columns}
              density="compact"
              loading={loading}
              disableRowSelectionOnClick
              pageSizeOptions={[10, 20, 50]}
              initialState={{
                pagination: {
                  paginationModel: { pageSize: 10, page: 0 },
                },
              }}
            />
          </div>
        </CardContent>
      </Card>
    </Box>
  );
}