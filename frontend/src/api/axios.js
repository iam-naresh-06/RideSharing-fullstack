import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8080",
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(
  (config) => {
  // ❌ DO NOT attach token for auth endpoints
  if (config.url.includes("/api/auth")||
      config.url.includes("/api/users/register")||
      config.url.includes("/api/drivers/register")
    ){ 
    return config;
  }

  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;    
},
  (error) =>  Promise.reject(error)
);

export default api;