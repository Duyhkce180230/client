import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { logIn } from "../services/authenticationService";
import { setToken } from "../services/sessionService";
import "../css/AdminLogin.css";
import { Box } from "@mui/material";

export default function AdminLogin() {
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState(null);
  const [type, setType] = useState("success");

  const showMessage = (msg, t = "success") => {
    setType(t);
    setMessage(msg);
    setTimeout(() => setMessage(null), 3500);
  };

  const handleLogin = async () => {
    try {
      const json = await logIn(username, password);
      if (json.code !== 0) {
        showMessage(json.message, "error");
        return;
      }

      const token = json.result?.token;
      if (!token) {
        showMessage("Missing access token", "error");
        return;
      }

      setToken(token);

      const payload = JSON.parse(atob(token.split(".")[1]));
      const role = payload.role || payload.roles?.[0] || payload.scope;
      const isFirstLogin = json.result?.firstLogin;

      // ❗ Nếu lần đầu đăng nhập → bắt đổi mật khẩu
      if (isFirstLogin) {
        showMessage("Please change your password first!", "info");
        navigate("/change-password-first");
        return;
      }

      // Hiển thị thông báo admin login
      if (role?.toUpperCase().includes("ADMIN")) {
        showMessage("Admin login successful!", "success");
      }

      setTimeout(() => {
        // ✅ Kiểm tra quyền admin
        if (role?.toUpperCase().includes("ADMIN")) {
          navigate("/admin");
        } else {
          showMessage("Access denied: Admins only!", "error");
          localStorage.removeItem("token");
        }
      }, 1000);

    } catch (err) {
      showMessage(err.message || "Login failed", "error");
    }
  };


  return (
      <div className="login-container admin-theme">
        {message && <div className={`snackbar ${type}`}>{message}</div>}

        <div className="login-card admin-card">
          <Box
              component="img"
              src="/logo/admin-logo.png"
              alt="Admin Logo"
              sx={{ width: 50, height: 50, borderRadius: 1, mb: 1 }}
          />
          <h2>Admin Portal</h2>
          <p>Sign in to manage the system</p>

          <input
              type="text"
              placeholder="Admin Email or Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
          />
          <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
          />

          <button className="primary-btn admin-btn" onClick={handleLogin}>
            Sign In
          </button>

          <p className="back-to-main" onClick={() => navigate("/login")}>
            ← Back to user login
          </p>
        </div>
      </div>
  );
}
