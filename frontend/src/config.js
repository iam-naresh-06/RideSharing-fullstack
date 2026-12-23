// Base URL for the Spring Boot backend. Override with VITE_API_URL in .env.
const rawBaseUrl = import.meta.env.VITE_API_URL || "http://localhost:8080";

export const API_BASE_URL = rawBaseUrl.replace(/\/+$/, "");
export const WS_URL = `${API_BASE_URL}/ws`;
