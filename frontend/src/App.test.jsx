import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it } from "vitest";
import App from "./App";
import { AuthProvider } from "./auth/AuthContext";
import { makeJwt } from "./testUtils";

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
  beforeEach(() => {
    localStorage.clear();
  });

  it("renders the landing page for signed-out visitors", () => {
    renderApp();
    expect(
      screen.getByRole("heading", { name: /ride into the/i })
    ).toBeInTheDocument();
  });

  it("renders landing primary call-to-action links", () => {
    renderApp();
    expect(
      screen.getByRole("link", { name: /get started/i })
    ).toHaveAttribute("href", "/login");
    expect(screen.getByRole("link", { name: /sign up/i })).toHaveAttribute(
      "href",
      "/login"
    );
  });

  it("redirects signed-out visitors from protected routes to the login page", async () => {
    renderApp(["/user"]);
    expect(
      await screen.findByRole("heading", { name: /ride with us/i })
    ).toBeInTheDocument();
  });

  it("redirects users with the wrong role to the unauthorized page", async () => {
    localStorage.setItem(
      "token",
      makeJwt({
        sub: "driver@example.com",
        role: "DRIVER",
        exp: Math.floor(Date.now() / 1000) + 3600,
      })
    );

    renderApp(["/user"]);

    expect(
      await screen.findByText(/not authorized to access this page/i)
    ).toBeInTheDocument();
  });

  it("renders the 404 page for unknown routes", () => {
    renderApp(["/this-route-does-not-exist"]);
    expect(
      screen.getByRole("heading", { name: /page not found/i })
    ).toBeInTheDocument();
  });
});
