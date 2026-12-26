import { expect, test, type Page } from "@playwright/test";
import { ADMIN_PASSWORD } from "./env";

const unique = (label: string) => `${label} ${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`;

async function logIn(page: Page, password = ADMIN_PASSWORD) {
  await page.goto("/admin/login");
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Log in" }).click();
}

test("the host pages are closed to everyone else", async ({ page, request }) => {
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/login$/);
  expect((await request.get("/admin/export")).status()).toBe(401);
});

test("a wrong password does not log in", async ({ page }) => {
  await logIn(page, "not the password");
  await expect(page.getByText("That password is not right.")).toBeVisible();
  await expect(page).toHaveURL(/\/admin\/login$/);
});

test("the host can hide, answer, show and delete a question", async ({ page, browser, baseURL }) => {
  const text = unique("Question for the host");

  const attendee = await browser.newContext({ baseURL });
  const phone = await attendee.newPage();
  await phone.goto("/");
  await phone.getByLabel("Your question").fill(text);
  await phone.getByLabel("Nickname").fill("Attendee");
  await phone.getByRole("button", { name: "Post question" }).click();
  await expect(phone.getByText("Posted. It is on the board.")).toBeVisible();

  await logIn(page);
  await expect(page).toHaveURL(/\/admin$/);
  const row = page.getByRole("listitem").filter({ hasText: text });

  await row.getByRole("button", { name: "Hide" }).click();
  await expect(row).toContainText("Hidden");
  await phone.reload();
  await expect(phone.getByText(text)).toHaveCount(0);

  await row.getByRole("button", { name: "Show" }).click();
  await row.getByRole("button", { name: "Mark answered" }).click();
  await expect(row).toContainText("Answered");
  await phone.reload();
  await expect(phone.getByRole("listitem").filter({ hasText: text })).toContainText("Answered");

  // Deleting takes two steps: open, then confirm.
  await row.getByText("Delete…").click();
  await row.getByRole("button", { name: "Yes, delete this question" }).click();
  await expect(row).toHaveCount(0);

  await attendee.close();
});

test("the host can delete all survey data", async ({ page, browser, baseURL }) => {
  const attendee = await browser.newContext({ baseURL });
  const phone = await attendee.newPage();
  await phone.goto("/survey");
  await phone.getByLabel("Student", { exact: true }).check();
  await phone.getByRole("button", { name: "Send my answers" }).click();
  await expect(phone.getByText("Thanks, your answers are in.")).toBeVisible();

  await logIn(page);
  await expect(page.getByText(/1 answer, 0 with an email/)).toBeVisible();
  await page.getByText("Delete survey data…").click();
  await page.getByRole("button", { name: "Yes, delete all survey data" }).click();
  await expect(page.getByText(/0 answers, 0 with an email/)).toBeVisible();

  await phone.goto("/results");
  await expect(phone.getByText("No responses yet")).toBeVisible();
  await attendee.close();
});
