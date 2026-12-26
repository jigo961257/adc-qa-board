import { expect, test } from "@playwright/test";

const unique = (label: string) => `${label} ${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`;

test("the health check says the database is reachable", async ({ request }) => {
  const response = await request.get("/api/health");
  expect(response.status()).toBe(200);
  expect(await response.json()).toEqual({ ok: true, db: true });
  expect(response.headers()["cache-control"]).toBe("no-store");
});

test("every page carries the basic security headers", async ({ request }) => {
  for (const path of ["/", "/survey", "/results", "/screen", "/admin/login"]) {
    const headers = (await request.get(path)).headers();
    expect(headers["x-content-type-options"], path).toBe("nosniff");
    expect(headers["x-frame-options"], path).toBe("DENY");
    expect(headers["referrer-policy"], path).toBe("strict-origin-when-cross-origin");
    expect(headers["x-powered-by"], path).toBeUndefined();
  }
});

test("slows down someone who posts too fast", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Nickname").fill("Fast");
  for (let i = 1; i <= 3; i++) {
    const text = unique(`Fast question ${i}`);
    await page.getByLabel("Your question").fill(text);
    await page.getByRole("button", { name: "Post question" }).click();
    // Wait for this very question to appear. The "Posted" message stays on screen between
    // posts, so waiting for it can pass before the new post has finished.
    await expect(page.getByText(text)).toBeVisible();
  }

  await page.getByLabel("Your question").fill(unique("Fast question 4"));
  await page.getByRole("button", { name: "Post question" }).click();
  await expect(page.getByText("You are posting too fast")).toBeVisible();
});

test("the projector view shows the top open question in big type", async ({ page }) => {
  const text = unique("Show me on the big screen");
  await page.goto("/");
  await page.getByLabel("Your question").fill(text);
  await page.getByLabel("Nickname").fill("Screen");
  await page.getByRole("button", { name: "Post question" }).click();
  await expect(page.getByText("Posted. It is on the board.")).toBeVisible();

  await page.goto("/screen");
  await expect(page.getByRole("heading", { name: "Questions from the room" })).toBeVisible();
  await expect(page.getByText(text)).toBeVisible();
});
