import axios from "axios";
import { CONFIG } from "./configuration";
import { getToken } from "../services/sessionService";

const httpClient = axios.create({
    baseURL: CONFIG.API_GATEWAY, // http://localhost:8888/api/v1
    timeout: 30000,
    headers: {
        "Content-Type": "application/json",
    },
});

// ✅ Gắn Bearer token tự động cho mọi request
httpClient.interceptors.request.use(
    (config) => {
        const token = getToken();
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        // console.log("Requesting:", config.url); // Uncomment để debug nếu cần
        return config;
    },
    (error) => Promise.reject(error)
);

export default httpClient;