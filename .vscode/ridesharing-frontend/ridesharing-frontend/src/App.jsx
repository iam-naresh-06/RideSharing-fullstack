// import { useState } from "react";
import Login from "./auth/Login";
// import { getTokenData } from "./utils/jwt";
import UserDashboard from "./pages/user/UserDashboard";
import DriverDashboard from "./pages/driver/DriverDashboard";
import {useAuth} from "./auth/AuthContext";


function App() {
  const {auth} = useAuth();

  if (!auth) {
    return <Login/>;
  }

  return auth.role === "USER"
    ? <UserDashboard/>
    : <DriverDashboard/>;
}

export default App;
