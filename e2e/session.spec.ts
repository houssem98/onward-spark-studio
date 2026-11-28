import { expect, test } from "@playwright/test";
import { loadEnv } from "vite";

// L14 T2: production mode against the test project. The session lives in the browser, so the
// server render of a reload has none; the client decides once it hydrates.
const env = loadEnv("test", process.cwd(), "");
const PRODUCTION = "http://localhost:3420";

test("a reload keeps a signed-in user on the route; after sign-out a reload asks to sign in", async ({
  page,
}) => {
  const served = await (await page.request.get(`${PRODUCTION}/investigations`)).text();
  expect(served).not.toContain("Sign in to continue");
  expect(served).toContain('aria-label="Loading"');
  // A submit before hydration is the browser's own GET, which reloads the page empty.
  await page.goto(`${PRODUCTION}/sign-in`, { waitUntil: "networkidle" });
  await page.getByLabel("Email").fill(env["TEST_ANALYST_EMAIL"]!);
  await page.getByLabel("Password").fill(env["TEST_ANALYST_PASSWORD"]!);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL(`${PRODUCTION}/`);
  for (const [path, title] of [
    ["/investigations", "Investigations & Reports"],
    ["/audit", "Audit Trail & Activity"],
  ] as const) {
    await page.goto(PRODUCTION + path);
    await page.reload();
    await expect(page.getByRole("heading", { level: 1, name: title })).toBeVisible();
    await expect(page.getByText("Sign in to continue")).toHaveCount(0);
  }
  await page.goto(`${PRODUCTION}/sign-in`);
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page.getByLabel("Email")).toBeVisible();
  await page.goto(`${PRODUCTION}/investigations`);
  await page.reload();
  await expect(page.getByText("Sign in to continue")).toBeVisible();
});
