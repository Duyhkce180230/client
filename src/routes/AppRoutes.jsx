import {
    BrowserRouter as Router,
    Route,
    Routes,
    Navigate,
} from "react-router-dom";
import MedicalRecordDetailPage from "../pages/MedicalRecordDetailPage";
import Login from "../pages/Login";
import Authenticate from "../components/Authenticate";
import AdminPage from "../pages/AdminPage";
import AdminLogin from "../pages/AdminLogin";
import { getToken } from "../services/sessionService";
import Header from "../components/header/Header";
import PatientPage from "../pages/PatientPage";
import PatientDetailPage from "../pages/PatientDetailPage";
import ChangePasswordPage from "../pages/ChangePasswordPage";
import HomePage from "../pages/HomePage";

// Test Order Result pages
import TestOrderPatientsPage from "../pages/TestOrderPatientsPage";

// Test Result Detail Page (Xem chi tiết từng kết quả nếu cần)
import TestResultDetailPage from "../pages/TestResultDetailPage";

// ✅ NEW: Trang tạo Test Order mới
import AddTestOrderPage from "../pages/testorders/AddTestOrderPage";

// ✅ NEW: Trang chi tiết Test Order (Xử lý luồng Pending -> InProgress -> Completed)
import TestOrderDetailPage from "../pages/testorders/TestOrderDetailPage";

// 🛡️ Component bảo vệ route cho admin
const AdminRoute = ({ children }) => {
    try {
        const token = getToken();
        if (!token) return <Navigate to="/login" replace />;

        // Giải mã JWT để lấy role
        const payload = JSON.parse(atob(token.split(".")[1]));
        const role =
            payload.role ||
            payload.roles?.[0] ||
            payload.authorities?.[0] ||
            payload.scope;

        // Chỉ cho phép nếu có role ADMIN
        if (role?.toString().toUpperCase().includes("ADMIN")) {
            return children;
        }
    } catch (err) {
        console.error("Invalid token:", err);
    }

    return <Navigate to="/" replace />;
};

const AppRoutes = () => {
    return (
        <Router>
            <Routes>
                {/* Auth */}
                <Route path="/login" element={<Login />} />
                <Route path="/admin/login" element={<AdminLogin />} />
                <Route path="/authenticate" element={<Authenticate />} />
                <Route
                    path="/change-password-first"
                    element={<ChangePasswordPage />}
                />

                {/* Home */}
                <Route path="/" element={<HomePage />} />

                {/* Admin */}
                <Route
                    path="/admin"
                    element={
                        <AdminRoute>
                            <>
                                <Header />
                                <AdminPage />
                            </>
                        </AdminRoute>
                    }
                />

                {/* Patients */}
                <Route
                    path="/patients"
                    element={
                        <>
                            <Header />
                            <PatientPage />
                        </>
                    }
                />

                {/* Medical Record Detail */}
                <Route
                  path="/patients/:patientId/records/:recordId"
                  element={
                    <>
                      <Header />
                      <MedicalRecordDetailPage />
                    </>
                  }
                />

                {/* Patient Detail (Chứa tab Medical Records và tab Test Orders) */}
                <Route
                    path="/patients/:patientId"
                    element={
                        <>
                            <Header />
                            <PatientDetailPage />
                        </>
                    }
                />

                {/* ✅ ROUTE: Add Test Order for a Patient */}
                <Route
                    path="/patients/:patientId/test-orders/new"
                    element={
                        <>
                            <Header />
                            <AddTestOrderPage />
                        </>
                    }
                />

                {/* ✅ ROUTE: Test Order Detail (Xử lý luồng chính) */}
                <Route
                    path="/test-orders/:orderId"
                    element={
                        <>
                            <Header />
                            <TestOrderDetailPage />
                        </>
                    }
                />

                {/* Route xem chi tiết 1 kết quả cụ thể (nếu cần dùng) */}
                <Route
                    path="/test-orders/:orderId/results"
                    element={
                        <>
                            <Header />
                            <TestResultDetailPage />
                        </>
                    }
                />

                {/* Test Order Result Management - Danh sách bệnh nhân (Dành cho Lab Technician nếu cần) */}
                <Route
                    path="/test-orders/patients"
                    element={
                        <>
                            <Header />
                            <TestOrderPatientsPage />
                        </>
                    }
                />
            </Routes>
        </Router>
    );
};

export default AppRoutes;