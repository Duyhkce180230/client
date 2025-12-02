import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getToken, setToken } from "../services/sessionService";
import "../Login.css";
import {
  logIn,
  isAuthenticated,
  sendResetCode,
  resetPassword,
} from "../services/authenticationService";
import {Box} from "@mui/material";

export default function Login() {
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState(null);
  const [type, setType] = useState("success");
  const [openForgot, setOpenForgot] = useState(false);
  const [forgotData, setForgotData] = useState({
    email: "",
    verificationCode: "",
    newPassword: "",
    confirmNewPassword: "",
  });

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

      // Giải mã token
      const payload = JSON.parse(atob(token.split(".")[1]));
      const role = payload.role || payload.roles?.[0] || payload.scope;
      const isFirstLogin = json.result?.firstLogin;

      // ❌ Nếu là ADMIN → không cho login, không lưu token
      if (role?.toUpperCase().includes("ADMIN")) {
        showMessage("Admin must log in using the Admin Login page!", "error");
        return;
      }

      // ✔️ User hợp lệ → Lưu token & redirect
      setToken(token);
      showMessage("Login successful!", "success");

      // ⛔ Nếu là lần đầu đăng nhập → bắt đổi mật khẩu
      if (isFirstLogin === true) {
        navigate("/change-password-first");
        return;
      }

      setTimeout(() => {
        navigate("/");
      }, 1000);

    } catch (err) {
      showMessage(err.message || "Login failed", "error");
    }
  };


  const handleResetPassword = async () => {
    const { email, verificationCode, newPassword, confirmNewPassword } = forgotData;

    if (!email || !verificationCode || !newPassword || !confirmNewPassword) {
      showMessage("Please fill in all fields!", "warning");
      return;
    }

    if (newPassword !== confirmNewPassword) {
      showMessage("Passwords do not match!", "warning");
      return;
    }

    try {
      const res = await resetPassword(forgotData);
      const data = res.data;

      if (data.code === 0) {
        showMessage(data.message || "Password reset successfully!", "success");

        // 🔹 Clear form reset password
        setForgotData({
          email: "",
          verificationCode: "",
          newPassword: "",
          confirmNewPassword: "",
        });

        // 🔹 Đóng dialog sau khi reset xong
        setOpenForgot(false);
      } else {
        showMessage(data.message || "Failed to reset password", "error");
      }

    } catch (err) {
      // Nếu API trả lỗi có message trong response
      const errMsg = err.response?.data?.message || err.message || "Reset failed";
      showMessage(errMsg, "error");
    }
  };


  useEffect(() => {
    if (isAuthenticated()) {
      navigate("/");
    }
  }, [navigate]);

  return (
      <div className="login-container">
        {message && <div className={`snackbar ${type}`}>{message}</div>}

        <div className="login-card">
          <Box
              component="img"
              src="/logo/laboratory.png"
              alt="logo"
              sx={{ width: 40, height: 40, borderRadius: 1 }}
          />
          <h2>Sign in</h2>
          <p>to continue to your account</p>

          <input
              type="text"
              placeholder="Email or Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
          />
          <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
          />

          <div className="forgot-row">
            <button
                type="button"
                className="link-btn"
                onClick={() => setOpenForgot(true)}
            >
              Forgot password?
            </button>
          </div>

          <button className="primary-btn" onClick={handleLogin}>
            Sign In
          </button>
        </div>

        {openForgot && (
            <div className="dialog-overlay">
              <div className="dialog">
                <h3>Reset Password</h3>
                <p>Please fill in your email, code, and new password.</p>
                <div className="dialog-row">
                  <input
                      type="email"
                      placeholder="Email"
                      value={forgotData.email}
                      onChange={(e) =>
                          setForgotData({ ...forgotData, email: e.target.value })
                      }
                  />
                  <button
                      className="outlined-btn"
                      onClick={async () => {
                        if (!forgotData.email) {
                          showMessage("Please enter your email first!", "warning");
                          return;
                        }
                        try {
                          const res = await sendResetCode(forgotData.email);
                          const data = res.data; // Vì service dùng axios => dữ liệu nằm trong res.data

                          if (data.code === 0) {
                            showMessage(data.message || "Verification code sent!", "success");
                          } else {
                            showMessage(data.message || "Failed to send verification code", "error");
                          }
                        } catch (err) {
                          const msg =
                              err.response?.data?.message ||
                              err.message ||
                              "Network error while sending code";
                          showMessage(msg, "error");
                        }
                      }}
                  >
                    Send Code
                  </button>

                </div>
                <input
                    type="text"
                    placeholder="Verification Code"
                    value={forgotData.verificationCode}
                    onChange={(e) =>
                        setForgotData({
                          ...forgotData,
                          verificationCode: e.target.value,
                        })
                    }
                />
                <input
                    type="password"
                    placeholder="New Password"
                    value={forgotData.newPassword}
                    onChange={(e) =>
                        setForgotData({ ...forgotData, newPassword: e.target.value })
                    }
                />
                <input
                    type="password"
                    placeholder="Confirm New Password"
                    value={forgotData.confirmNewPassword}
                    onChange={(e) =>
                        setForgotData({
                          ...forgotData,
                          confirmNewPassword: e.target.value,
                        })
                    }
                />

                <div className="dialog-actions">
                  <button
                      onClick={() => setOpenForgot(false)}
                      className="cancel-btn"
                  >
                    Cancel
                  </button>
                  <button className="primary-btn" onClick={handleResetPassword}>
                    Reset Password
                  </button>
                </div>
              </div>
            </div>
        )}
      </div>
  );
}
