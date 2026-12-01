import axios from "axios";

const API_URL =
  import.meta.env.VITE_API_URL ||
  "https://scriptaura.onrender.com";

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  // Render's free instances can take about a minute to wake from sleep.
  timeout: 75000,
});

console.log("Centralized API URL initialized as:", API_URL);

export default api;
