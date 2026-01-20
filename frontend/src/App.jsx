import AppRoutes from "./routes/AppRoutes";
import useSessionWatcher from "./auth/useSessionWatcher";
import { ThemeProvider } from "./context/ThemeContext";

function App() {
  useSessionWatcher();
  return (
    <ThemeProvider>
      <AppRoutes />
    </ThemeProvider>
  );
}

export default App;