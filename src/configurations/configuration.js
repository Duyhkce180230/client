export const OAuthConfig = {
  clientId: "212158382903-gs3rhk4vpes41928c254tk0jpi61j4ji.apps.googleusercontent.com",
  redirectUri: "http://localhost:3000/authenticate",
  authUri: "https://accounts.google.com/o/oauth2/auth",
};

export const CONFIG = {
API_GATEWAY: "https://gateway-2-ol7s.onrender.com/api/v1",
PATIENT_API: "https://gateway-2-ol7s.onrender.com/api/v1",
}
export const API = {
 LOGIN: "/identity/auth/log-in",
  MY_INFO: "/identity/users/my-info",
  CREATE_USER: "/identity/users/create-users",
  UPDATE_USER: "/identity/users/update-users",
  FORGOT_PASSWORD: "/identity/auth/forgot-password",
  RESET_PASSWORD: "/identity/auth/reset-password",
  CHANGE_PASSWORD: "/identity/users/change-password",
  SEND_EMAIL: "/identity/auth/send-email",
  REGISTER: "/identity/auth/verify-and-register",
  USERS: "/identity/users",

  ROLES: "/identity/roles",
  PERMISSION: "/identity/permissions",
  VERIFY_AND_REGISTER: "/identity/auth/verify-and-register",
  LOGOUT: "/identity/auth/logout",

PATIENTS: "/patient/patients",
 PATIENT_SEARCH: "/patient/patients/search",

   MEDICAL_RECORDS: "/patient/medical-records",
   MEDICAL_RECORD_SEARCH: "/patient/medical-records/search",

    TEST_ORDERS: "/test-orders",
    TEST_ORDER_SEARCH: "/test-orders/search",
};

