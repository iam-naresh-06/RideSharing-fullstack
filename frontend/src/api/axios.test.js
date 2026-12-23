import { AxiosError } from "axios";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import api from "./axios";

const okAdapter = (capture) => async (config) => {
  capture?.(config);
  return { data: { ok: true }, status: 200, statusText: "OK", headers: {}, config };
};

const failAdapter = (status) => async (config) => {
  throw new AxiosError(
    `Request failed with status code ${status}`,
    "ERR_BAD_REQUEST",
    config,
    null,
    { data: {}, status, statusText: "Error", headers: {}, config }
  );
};

describe("api axios client", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it("attaches the stored token to authenticated requests", async () => {
    localStorage.setItem("token", "abc");
    let seen;

    await api.get("/api/rides/user", {
      adapter: okAdapter((config) => {
        seen = config;
      }),
    });

    expect(seen.headers.Authorization).toBe("Bearer abc");
  });

  it("does not attach the token to auth/register endpoints", async () => {
    localStorage.setItem("token", "abc");

    for (const url of ["/api/auth/send-otp", "/api/users/register", "/api/drivers/register"]) {
      let seen;

      await api.post(url, {}, {
        adapter: okAdapter((config) => {
          seen = config;
        }),
      });

      expect(seen.headers.Authorization).toBeUndefined();
    }
  });

  it("omits Authorization when no token is stored", async () => {
    let seen;

    await api.get("/api/users/me", {
      adapter: okAdapter((config) => {
        seen = config;
      }),
    });

    expect(seen.headers.Authorization).toBeUndefined();
  });

  it("tolerates config objects without a url in the request interceptor", () => {
    const handler = api.interceptors.request.handlers[0].fulfilled;
    localStorage.setItem("token", "abc");

    const result = handler({ headers: {} });

    expect(result.headers.Authorization).toBe("Bearer abc");
  });

  it("clears the token and notifies listeners on 401", async () => {
    localStorage.setItem("token", "abc");
    const listener = vi.fn();
    window.addEventListener("auth:unauthorized", listener);

    await expect(
      api.get("/api/users/me", { adapter: failAdapter(401) })
    ).rejects.toBeInstanceOf(AxiosError);

    expect(localStorage.getItem("token")).toBeNull();
    expect(listener).toHaveBeenCalledTimes(1);

    window.removeEventListener("auth:unauthorized", listener);
  });

  it("does not clear the token or notify listeners on 401 from auth endpoints", async () => {
    localStorage.setItem("token", "abc");
    const listener = vi.fn();
    window.addEventListener("auth:unauthorized", listener);

    await expect(
      api.post("/api/auth/login", {}, { adapter: failAdapter(401) })
    ).rejects.toBeTruthy();

    expect(localStorage.getItem("token")).toBe("abc");
    expect(listener).not.toHaveBeenCalled();

    window.removeEventListener("auth:unauthorized", listener);
  });

  it("does not dispatch an event when there was no stored token", async () => {
    const listener = vi.fn();
    window.addEventListener("auth:unauthorized", listener);

    await expect(
      api.get("/api/users/me", { adapter: failAdapter(401) })
    ).rejects.toBeTruthy();

    expect(listener).not.toHaveBeenCalled();

    window.removeEventListener("auth:unauthorized", listener);
  });

  it("leaves the token intact for non-401 errors", async () => {
    localStorage.setItem("token", "abc");

    await expect(
      api.get("/api/users/me", { adapter: failAdapter(500) })
    ).rejects.toBeTruthy();

    expect(localStorage.getItem("token")).toBe("abc");
  });
});
