import { expect, test, type Page } from "@playwright/test";
import { sql } from "./db";

const OPT_IN = "Email me the slides, repo and checklists after the session";

async function send(page: Page, button = "Send my answers") {
  await page.getByRole("button", { name: button }).click();
  await expect(page.getByText("Thanks, your answers are in.")).toBeVisible();
}

test("the results start empty, then show the room after one answer", async ({ page }) => {
  await page.goto("/results");
  await expect(page.getByText("No responses yet")).toBeVisible();

  await page.goto("/survey");
  await page.getByLabel("Student", { exact: true }).check();
  await page.getByLabel("Playwright", { exact: true }).check();
  await page.getByLabel("Next.js", { exact: true }).check();
  await send(page);

  await page.goto("/results");
  await expect(page.locator("section[aria-label='Responses so far'] p").first()).toHaveText("1");
  await expect(page.getByRole("listitem").filter({ hasText: /Student\s*1\s*100%/ })).toBeVisible();
  await expect(page.getByRole("img", { name: "Playwright: 1 of 1 people, 100%" })).toBeVisible();
  await expect(page.getByRole("img", { name: "Docker: 0 of 1 people, 0%" })).toBeVisible();
});

test("asks for a role and keeps the other answers", async ({ page }) => {
  await page.goto("/survey");
  await page.getByLabel("Claude Code", { exact: true }).check();
  await page.getByRole("button", { name: "Send my answers" }).click();
  await expect(page.getByText("Choose the option that fits you best.")).toBeVisible();
  await expect(page.getByLabel("Claude Code", { exact: true })).toBeChecked();
});

test("keeps an email only while the opt-in is ticked", async ({ page }) => {
  await page.goto("/survey");
  await page.getByLabel("Freelancer", { exact: true }).check();
  await page.getByLabel(OPT_IN).check();
  await page.getByLabel("Email", { exact: true }).fill("freelancer@example.com");
  await send(page);

  const stored = `select "emailOptIn", email from "SurveyResponse" where role = 'FREELANCER'`;
  expect(await sql(stored)).toEqual([{ emailOptIn: true, email: "freelancer@example.com" }]);

  // Change my mind: untick the box. The stored email must go.
  await page.getByRole("button", { name: "Change my answers" }).click();
  await page.getByLabel(OPT_IN).uncheck();
  await send(page, "Update my answers");
  expect(await sql(stored)).toEqual([{ emailOptIn: false, email: null }]);
});

test("the public results never show names or emails", async ({ page }) => {
  await page.goto("/survey");
  await page.getByLabel("Other", { exact: true }).check();
  await page.getByLabel("Your name").fill("Jane Tester");
  await page.getByLabel(OPT_IN).check();
  await page.getByLabel("Email", { exact: true }).fill("jane.tester@example.com");
  await send(page);

  await page.goto("/results");
  await expect(page.getByRole("heading", { name: "Who is here" })).toBeVisible();
  const text = await page.locator("body").innerText();
  expect(text).not.toContain("Jane");
  expect(text).not.toContain("jane.tester");
});
