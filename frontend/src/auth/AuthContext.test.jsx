import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AuthProvider, useAuth } from "./AuthContext";
import { getMyProfile } from "../api/userApi";
import { makeJwt } from "../testUtils";

vi.mock("../api/userApi", () => ({
  getMyProfile: vi.fn(),
}));

const wrapper = ({ children }) => <AuthProvider>{children}</AuthProvider>;

describe("AuthContext", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.resetAllMocks();
  });

  it("resolves to null when there is no stored token", async () => {
    const { result } = renderHook(() => useAuth(), { wrapper });

    await waitFor(() => expect(result.current.auth).toBeNull());
  });

  it("restores the decoded user from a stored token", async () => {
    const token = makeJwt({ sub: "user@example.com", role: "USER" });
    localStorage.setItem("token", token);

    const { result } = renderHook(() => useAuth(), { wrapper });

    await waitFor(() =>
      expect(result.current.auth).toEqual({
        token,
        email: "user@example.com",
        role: "USER",
      })
    );
  });

  it("discards an invalid stored token", async () => {
    localStorage.setItem("token", "not-a-jwt");

    const { result } = renderHook(() => useAuth(), { wrapper });

    await waitFor(() => expect(result.current.auth).toBeNull());
    expect(localStorage.getItem("token")).toBeNull();
  });

  it("logs in, stores the token and merges the fetched profile", async () => {
    getMyProfile.mockResolvedValueOnce({ name: "Asha", profilePicture: "/a.png" });

    const { result } = renderHook(() => useAuth(), { wrapper });
    await waitFor(() => expect(result.current.auth).toBeNull());

    const token = makeJwt({ sub: "asha@example.com", role: "USER" });
    let returned;

    act(() => {
      returned = result.current.login(token);
    });

    expect(returned).toEqual({
      token,
      email: "asha@example.com",
      role: "USER",
    });
    expect(localStorage.getItem("token")).toBe(token);

    await waitFor(() =>
      expect(result.current.auth).toEqual({
        token,
        email: "asha@example.com",
        role: "USER",
        name: "Asha",
        profilePicture: "/a.png",
      })
    );
    expect(getMyProfile).toHaveBeenCalledTimes(1);
  });

  it("logs out and clears the stored token", async () => {
    const token = makeJwt({ sub: "user@example.com", role: "USER" });
    localStorage.setItem("token", token);

    const { result } = renderHook(() => useAuth(), { wrapper });
    await waitFor(() => expect(result.current.auth).not.toBeNull());

    act(() => {
      result.current.logout();
    });

    expect(result.current.auth).toBeNull();
    expect(localStorage.getItem("token")).toBeNull();
  });

  it("clears auth when the axios client emits auth:unauthorized", async () => {
    const token = makeJwt({ sub: "user@example.com", role: "USER" });
    localStorage.setItem("token", token);

    const { result } = renderHook(() => useAuth(), { wrapper });
    await waitFor(() => expect(result.current.auth).not.toBeNull());

    act(() => {
      window.dispatchEvent(new Event("auth:unauthorized"));
    });

    expect(result.current.auth).toBeNull();
  });

  it("keeps the existing auth when refreshing the profile fails", async () => {
    const token = makeJwt({ sub: "user@example.com", role: "USER" });
    localStorage.setItem("token", token);
    getMyProfile.mockRejectedValueOnce(new Error("network down"));
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    const { result } = renderHook(() => useAuth(), { wrapper });
    await waitFor(() => expect(result.current.auth).not.toBeNull());

    await act(async () => {
      await result.current.refreshUser();
    });

    expect(result.current.auth).toMatchObject({
      token,
      email: "user@example.com",
      role: "USER",
    });
    expect(consoleSpy).toHaveBeenCalled();

    consoleSpy.mockRestore();
  });
});
