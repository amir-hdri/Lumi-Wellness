import { expect, type Page, type APIRequestContext } from "@playwright/test";
export const api = "http://127.0.0.1:8100/api/v1";

export async function signIn(page: Page, request: APIRequestContext, role: string) {
  const username =
    role === "receptionist"
      ? "reception"
      : ["athlete", "coach"].includes(role)
        ? `${role}1`
        : role;
  const password = role === "receptionist" ? "reception123" : `${role}123`;
  const result = await request.post(`${api}/auth/login`, {
    data: { email: `${username}@gymapp.ir`, password },
  });
  expect(result.ok()).toBeTruthy();
  const auth = (await result.json()).data;
  const browserSession = await page.request.post("/api/v1/auth/login", {
    headers: { Origin: "http://127.0.0.1:3300", "X-Lumi-Browser": "1" },
    data: { email: `${username}@gymapp.ir`, password, rememberMe: true },
  });
  expect(browserSession.ok()).toBeTruthy();
  expect((await browserSession.json()).data.tokens).toBeUndefined();
  await page.addInitScript((user) => {
    localStorage.setItem("auth_user", JSON.stringify(user));
    localStorage.setItem("theme", "dark");
  }, auth.user);
  return {
    ...auth,
    headers: { Authorization: `Bearer ${auth.tokens.accessToken}` },
  };
}
