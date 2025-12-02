import { getToken, removeToken, setToken } from "./sessionService";
import httpClient from "../configurations/httpClient";
import { API } from "../configurations/configuration";

export const logIn = async (username, password) => {
  try {
    const response = await httpClient.post(API.LOGIN, {
      username,
      password,
    });
    const json = response.data;

    if (json.result?.token) {
      setToken(json.result.token);
    }

    return json; // Trả luôn object data
  } catch (error) {
    // Bắt lỗi network hoặc lỗi từ server
    console.error("Login error:", error);
    throw error.response?.data || { message: "Network error" };
  }
};

export const logOut = async () => {
  const token = getToken();

  if (!token) {
    console.warn("⚠️ No token found, skipping logout call");
    removeToken();
    return;
  }

  try {
    // Gửi token trong body (phù hợp với LogoutRequest DTO)
    const response = await httpClient.post(API.LOGOUT, { token });
    removeToken();
    const json = response.data;
    return json;
  } catch (error) {
    console.error("❌ Logout error:", error.response?.data || error.message);
  } finally {
    removeToken();
  }
};


export const isAuthenticated = () => {
  return getToken();
};


export async function sendResetCode(email) {
  return httpClient.post(API.FORGOT_PASSWORD, { email });
}

export async function resetPassword(data) {
  return httpClient.post(API.RESET_PASSWORD, data);
}

// Đăng ký và xác minh mã
export const verifyAndRegister = async (formData) => {
  const response = await httpClient.post(API.VERIFY_AND_REGISTER, formData);
  return response.data;
};

// Gửi mã xác thực đến email (đăng ký)
export const sendEmailVerification = async (email) => {
  const response = await httpClient.post(API.SEND_EMAIL, { email });
  return response.data;
};