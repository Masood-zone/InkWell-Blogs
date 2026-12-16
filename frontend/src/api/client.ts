import axios from "axios";

// In Vercel services mode the backend is internal and reached via the
// /api rewrite on the same origin, so an empty baseURL (relative URLs) works.
// Locally (two dev servers) set NEXT_PUBLIC_API_URL=http://localhost:3002.
export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "";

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