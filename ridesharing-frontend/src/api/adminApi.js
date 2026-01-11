import api from "./axios";

export const getAllUsers = () =>
  api.get("/api/admin/users").then(res => res.data);

export const getAllDrivers = () =>
  api.get("/api/admin/drivers").then(res => res.data);

export const getAllRides = () =>
  api.get("/api/admin/rides").then(res => res.data);

export const forceDriverOffline = (id) =>
  api.post(`/api/admin/drivers/${id}/offline`).then(res => res.data);