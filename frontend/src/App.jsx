import AppRoutes from "./routes/AppRoutes";
import useSessionWatcher from "./auth/useSessionWatcher";
import { ThemeProvider } from "./context/ThemeContext";
import { ToastProvider } from "./context/ToastContext";

function App() {
  useSessionWatcher();
  return (
    <ThemeProvider>
      <ToastProvider>
        <AppRoutes />
      </ToastProvider>
    </ThemeProvider>
  );
}

export default App;