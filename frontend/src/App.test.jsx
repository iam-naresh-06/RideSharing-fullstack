import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import App from "./App";
import { AuthProvider } from "./auth/AuthContext";

function renderApp() {
  return render(
    <MemoryRouter initialEntries={["/"]}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </MemoryRouter>
  );
}

describe("App", () => {
  it("renders the landing page for signed-out visitors", () => {
    renderApp();
    expect(
      screen.getByRole("heading", { name: /ride into the/i })
    ).toBeInTheDocument();
  });
});
