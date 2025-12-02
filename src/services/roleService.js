import httpClient from "../configurations/httpClient";
import { API } from "../configurations/configuration";

export const getRole = () => httpClient.get(API.ROLES);
export const createRole = (data) => httpClient.post(API.ROLES, data);
export const updateRole = (id, data) => httpClient.put(`${API.ROLES}/${id}`, data);
export const deleteRole = (id) => httpClient.delete(`${API.ROLES}/${id}`);
