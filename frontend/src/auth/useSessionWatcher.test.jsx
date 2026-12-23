import { act, renderHook } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import useSessionWatcher from "./useSessionWatcher";
import { makeJwt } from "../testUtils";

const session = { auth: null, logout: vi.fn() };

vi.mock("./AuthContext", () => ({
  useAuth: () => session,
}));

const wrapper = ({ children }) => (
  <MemoryRouter initialEntries={["/user"]}>{children}</MemoryRouter>
);

function renderWatcher() {
  return renderHook(
    () => {
      useSessionWatcher();
      return useLocation();
    },
    { wrapper }
  );
}

describe("useSessionWatcher", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-01T00:00:00Z"));
    session.auth = null;
    session.logout = vi.fn(() => {
      session.auth = null;
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("does nothing when there is no token", () => {
    renderWatcher();

    act(() => {
      vi.advanceTimersByTime(24 * 60 * 60 * 1000);
    });

    expect(session.logout).not.toHaveBeenCalled();
  });

  it("logs out immediately for an already-expired token", () => {
    const exp = Math.floor(Date.now() / 1000) - 10;
    session.auth = { token: makeJwt({ sub: "u@example.com", role: "USER", exp }) };

    const { result } = renderWatcher();

    expect(session.logout).toHaveBeenCalledTimes(1);
    expect(result.current.pathname).toBe("/login");
  });

  it("logs out immediately for a malformed token", () => {
    session.auth = { token: "not-a-jwt" };

    const { result } = renderWatcher();

    expect(session.logout).toHaveBeenCalledTimes(1);
    expect(result.current.pathname).toBe("/login");
  });

  it("logs out immediately when the token has no expiry claim", () => {
    session.auth = { token: makeJwt({ sub: "u@example.com", role: "USER" }) };

    const { result } = renderWatcher();

    expect(session.logout).toHaveBeenCalledTimes(1);
    expect(result.current.pathname).toBe("/login");
  });

  it("schedules logout at the token expiry time", () => {
    const exp = Math.floor(Date.now() / 1000) + 60;
    session.auth = { token: makeJwt({ sub: "u@example.com", role: "USER", exp }) };

    const { result } = renderWatcher();

    expect(session.logout).not.toHaveBeenCalled();
    expect(result.current.pathname).toBe("/user");

    act(() => {
      vi.advanceTimersByTime(59_999);
    });
    expect(session.logout).not.toHaveBeenCalled();
    expect(result.current.pathname).toBe("/user");

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(session.logout).toHaveBeenCalledTimes(1);
    expect(result.current.pathname).toBe("/login");
  });

  it("clears the expiry timer on unmount", () => {
    const exp = Math.floor(Date.now() / 1000) + 60;
    session.auth = { token: makeJwt({ sub: "u@example.com", role: "USER", exp }) };

    const { unmount } = renderWatcher();
    unmount();

    act(() => {
      vi.advanceTimersByTime(120_000);
    });

    expect(session.logout).not.toHaveBeenCalled();
  });
});
