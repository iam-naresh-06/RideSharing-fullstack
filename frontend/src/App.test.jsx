import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import App from "./App";
import { AuthProvider } from "./auth/AuthContext";

function renderApp(initialEntries = ["/"]) {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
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

  it("renders the 404 page for unknown routes", () => {
    renderApp(["/this-route-does-not-exist"]);
    expect(
      screen.getByRole("heading", { name: /page not found/i })
    ).toBeInTheDocument();
  });
});
