import AppRoutes from "./routes/AppRoutes";
import useSessionWatcher from "./auth/useSessionWatcher";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./context/ThemeContext";
import { ToastProvider } from "./context/ToastContext";

function App() {
  useSessionWatcher();
  return (
    <ThemeProvider>
      <ToastProvider>
        <ErrorBoundary>
          <AppRoutes />
        </ErrorBoundary>
      </ToastProvider>
    </ThemeProvider>
  );
}

export default App;
