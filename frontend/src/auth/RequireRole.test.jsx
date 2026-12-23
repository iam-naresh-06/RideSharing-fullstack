import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import RequireRole from "./RequireRole";

const authHolder = { current: undefined };

vi.mock("./AuthContext", () => ({
  useAuth: () => ({ auth: authHolder.current }),
}));

function renderProtected(initialPath = "/protected") {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <Routes>
        <Route
          path="/protected"
          element={
            <RequireRole role="USER">
              <div>protected content</div>
            </RequireRole>
          }
        />
        <Route path="/login" element={<div>login page</div>} />
        <Route path="/unauthorized" element={<div>unauthorized page</div>} />
      </Routes>
    </MemoryRouter>
  );
}

describe("RequireRole", () => {
  beforeEach(() => {
    authHolder.current = undefined;
  });

  it("renders children when the role matches", () => {
    authHolder.current = { role: "USER" };
    renderProtected();

    expect(screen.getByText("protected content")).toBeInTheDocument();
  });

  it("redirects signed-out users to the login page", () => {
    authHolder.current = null;
    renderProtected();

    expect(screen.getByText("login page")).toBeInTheDocument();
    expect(screen.queryByText("protected content")).not.toBeInTheDocument();
  });

  it("renders nothing while auth is still resolving", () => {
    authHolder.current = undefined;
    renderProtected();

    expect(screen.queryByText("protected content")).not.toBeInTheDocument();
    expect(screen.queryByText("login page")).not.toBeInTheDocument();
    expect(screen.queryByText("unauthorized page")).not.toBeInTheDocument();
  });

  it("redirects users with the wrong role to the unauthorized page", () => {
    authHolder.current = { role: "DRIVER" };
    renderProtected();

    expect(screen.getByText("unauthorized page")).toBeInTheDocument();
    expect(screen.queryByText("protected content")).not.toBeInTheDocument();
  });
});
