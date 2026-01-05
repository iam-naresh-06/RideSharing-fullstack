import { useState } from "react";
import Login from "./auth/Login";
import UserDashboard from "./pages/UserDashboard";
import DriverDashboard from "./pages/DriverDashboard";
import { getTokenData } from "./utils/jwt";

function App() {
  const [auth, setAuth] = useState(getTokenData());

  if (!auth) {
    return <Login onLogin={setAuth} />;
  }

  return auth.role === "USER"
    ? <UserDashboard userId={auth.id} />
    : <DriverDashboard driverId={auth.id} />;
}

export default App;
