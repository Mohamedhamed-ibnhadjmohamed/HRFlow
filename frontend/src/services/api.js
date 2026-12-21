
import axios from "axios";
import { store } from "../redux/store";

// Instance Axios centralisée
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// Intercepteur de requête JWT
api.interceptors.request.use(
  (config) => {
    // Récupération du token depuis Redux
    const token = store.getState().auth.token;

    // Ajout automatique du token
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;
