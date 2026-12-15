import axios, { type AxiosAdapter } from "axios";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiClient } from "./api-client";

const originalAdapter = axios.defaults.adapter;
beforeEach(() =>
  vi.stubGlobal("localStorage", { getItem: () => null, clear: () => {} }),
);
afterEach(() => {
  axios.defaults.adapter = originalAdapter;
  vi.unstubAllGlobals();
});

describe("real API pagination", () => {
  it("loads every page and preserves filters for a client-paginated directory", async () => {
    const adapter = vi.fn<AxiosAdapter>(async (config) => {
      const page = config.params?.page ?? 1;
      return {
        data: {
          success: true,
          data: [{ id: `user-${page}` }],
          meta: { page, pageSize: 1, total: 3, totalPages: 3 },
        },
        status: 200,
        statusText: "OK",
        headers: {},
        config,
      };
    });
    axios.defaults.adapter = adapter;
    const result = await new ApiClient().getUsers({ role: "athlete" });
    expect(result.data?.map((u) => u.id)).toEqual([
      "user-1",
      "user-2",
      "user-3",
    ]);
    // The directory's own first page plus the re-reads of every page at the
    // follow-up size (the adaptor above serves one row per request).
    expect(adapter).toHaveBeenCalledTimes(4);
    expect(
      adapter.mock.calls.every(([config]) => config.params.role === "athlete"),
    ).toBe(true);
    expect(result.meta?.totalPages).toBe(1);
  });

  it("keeps an explicitly requested server page paginated", async () => {
    const adapter = vi.fn<AxiosAdapter>(async (config) => ({
      data: {
        success: true,
        data: [{ id: "user-2" }],
        meta: { page: 2, pageSize: 1, total: 3, totalPages: 3 },
      },
      status: 200,
      statusText: "OK",
      headers: {},
      config,
    }));
    axios.defaults.adapter = adapter;
    const result = await new ApiClient().getUsers({ page: 2, page_size: 1 });
    expect(adapter).toHaveBeenCalledTimes(1);
    expect(result.meta?.page).toBe(2);
    expect(result.meta?.totalPages).toBe(3);
  });

  it("reports a failed later page instead of presenting an incomplete total as complete", async () => {
    axios.defaults.adapter = async (config) => {
      if (config.params?.page === 2) throw new Error("Network interrupted");
      return {
        data: {
          success: true,
          data: [{ id: "first" }],
          meta: { page: 1, pageSize: 1, total: 2, totalPages: 2 },
        },
        status: 200,
        statusText: "OK",
        headers: {},
        config,
      };
    };
    await expect(new ApiClient().getUsers()).rejects.toThrow(
      "Network interrupted",
    );
  });
});

describe("logout revocation", () => {
  it("uses the same-origin cookie bridge without sending a credential in the browser body", async () => {
    const adapter = vi.fn<AxiosAdapter>(async (config) => ({
      data: { success: true, message: "Logged out successfully" },
      status: 200,
      statusText: "OK",
      headers: {},
      config,
    }));
    axios.defaults.adapter = adapter;

    await new ApiClient().logout();

    const [config] = adapter.mock.calls[0];
    const body =
      typeof config.data === "string" ? JSON.parse(config.data) : config.data;
    expect(config.url).toBe("/auth/logout");
    expect(config.baseURL).toBe("/api/v1");
    expect(config.headers.get("X-Lumi-Browser")).toBe("1");
    expect(body).toEqual({});
  });
});

describe("real API pagination ceiling", () => {
  it("does not skip the rows past a short first page", async () => {
    // 11 rows: the directory's first page holds 10, and a "page 2 at 100 rows"
    // request comes back empty, which used to drop the 11th row entirely.
    const all = Array.from({ length: 11 }, (_, i) => ({ id: `user-${i + 1}` }));
    axios.defaults.adapter = async (config) => {
      const page = config.params?.page ?? 1;
      const size = config.params?.page_size ?? 10;
      return {
        data: {
          success: true,
          data: all.slice((page - 1) * size, page * size),
          meta: { page, pageSize: size, total: all.length, totalPages: Math.ceil(all.length / size) },
        },
        status: 200,
        statusText: "OK",
        headers: {},
        config,
      };
    };

    const result = await new ApiClient().getUsers();

    expect(result.data?.map((u) => u.id)).toContain("user-11");
    expect(result.data?.length).toBe(11);
  });

  it("caps follow-ups at 20 pages and asks for 100 rows each", async () => {
    const adapter = vi.fn<AxiosAdapter>(async (config) => {
      const page = config.params?.page ?? 1;
      return {
        data: {
          success: true,
          data: [{ id: `user-${page}` }],
          meta: { page, pageSize: 1, total: 1000, totalPages: 1000 },
        },
        status: 200,
        statusText: "OK",
        headers: {},
        config,
      };
    });
    axios.defaults.adapter = adapter;

    const result = await new ApiClient().getUsers({ role: "athlete" });

    // First page plus the 20 follow-up requests the ceiling allows.
    expect(adapter).toHaveBeenCalledTimes(21);
    expect(
      adapter.mock.calls
        .slice(1)
        .every(([config]) => config.params.page_size === 100),
    ).toBe(true);
    expect(result.data?.length).toBe(20);
  });
});
