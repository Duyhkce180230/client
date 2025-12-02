import httpClient from "../configurations/httpClient";
import { API } from "../configurations/configuration";

export const getPermissions = () => httpClient.get(API.PERMISSION);
export const createPermission = (data) => httpClient.post(API.PERMISSION, data);
export const updatePermission = (id, data) =>
    httpClient.put(`${API.PERMISSION}/${id}`, data);
export const deletePermission = (id) => httpClient.delete(`${API.PERMISSION}/${id}`);
