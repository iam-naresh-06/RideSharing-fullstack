import AppRoutes from "./routes/AppRoutes";
import useSessionWatcher from "./auth/useSessionWatcher";
function App() {
  useSessionWatcher();
  return (
      <>
        <AppRoutes />
      </>
  )
}

export default App;