import axios from "axios";

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3002";

export const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

// Unwrap the backend's { success, message, data } envelope and surface
// the server message on errors.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message ?? error.message ?? "Request failed";
    return Promise.reject(new Error(message));
  }
);