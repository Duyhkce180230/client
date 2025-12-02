import httpClient from "../configurations/httpClient";
import { API } from "../configurations/configuration";

export const getUsers = (page = 0, size = 5, search = "") => {
    return httpClient.get(`${API.USERS}?page=${page}&size=${size}&search=${encodeURIComponent(search)}`);
};

export const getMyInfo = () => httpClient.get(API.MY_INFO);
export const deleteUser = (userId) => httpClient.delete(`${API.USERS}/${userId}`);
export const updateUser = (userId, data) =>
    httpClient.put(`${API.UPDATE_USER }/${userId}`, data);
export const createUser = (data) => httpClient.post(API.CREATE_USER, data);

export const changePassword = (userId, data) =>
    httpClient.post(`${API.CHANGE_PASSWORD}/${userId}`, data);
