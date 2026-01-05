import { jwtDecode } from "jwt-decode";


export function getTokenData() {
  const token = localStorage.getItem("token");
  if (!token) return null;

  const decoded = jwtDecode(token);
  // subject = "USER:1" or "DRIVER:2"
  const [role, id] = decoded.sub.split(":");

  return { role, id };
}
