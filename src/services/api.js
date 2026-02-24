import axios from "axios";

//const api = axios.create({
//  baseURL: "http://localhost:8080", // your Spring Boot backend
//});
const api = axios.create({
  baseURL:"/",  // ← Empty = use relative paths
  // OR baseURL: "/"
});

// Add token to every request if exists
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;