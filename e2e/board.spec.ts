import { expect, test, type Page } from "@playwright/test";

const unique = (label: string) => `${label} ${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`;

const card = (page: Page, text: string) => page.getByRole("listitem").filter({ hasText: text });
const voteButton = (page: Page, text: string) => card(page, text).getByRole("button");

async function ask(page: Page, text: string, nickname = "Tester") {
  await page.getByLabel("Your question").fill(text);
  await page.getByLabel("Nickname").fill(nickname);
  await page.getByRole("button", { name: "Post question" }).click();
  await expect(page.getByText("Posted. It is on the board.")).toBeVisible();
  await expect(card(page, text)).toBeVisible();
}

test("posts a question and shows it on the board", async ({ page }) => {
  const text = unique("Does the board work?");
  await page.goto("/");
  await ask(page, text, "Playwright");
  await expect(card(page, text)).toContainText("Playwright");
  // The form is ready for the next question, and still knows the nickname.
  await expect(page.getByLabel("Your question")).toHaveValue("");
  await expect(page.getByLabel("Nickname")).toHaveValue("Playwright");
});

test("keeps what you typed when a question is too short", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Your question").fill("hi");
  await page.getByLabel("Nickname").fill("Tester");
  await page.getByRole("button", { name: "Post question" }).click();
  await expect(page.getByText("Write at least 5 characters.")).toBeVisible();
  await expect(page.getByLabel("Your question")).toHaveValue("hi");
});

test("counts one vote per device per question, even from a stale tab", async ({ browser, baseURL }) => {
  const text = unique("Vote rule");

  // One phone: two tabs share the same cookies, so they are the same device.
  const phone = await browser.newContext({ baseURL });
  const tab1 = await phone.newPage();
  await tab1.goto("/");
  await ask(tab1, text);

  const tab2 = await phone.newPage();
  await tab2.goto("/");
  await expect(voteButton(tab2, text)).toHaveAccessibleName(/Upvote this question\. 0 votes so far/);

  await voteButton(tab1, text).click();
  await expect(voteButton(tab1, text)).toHaveAccessibleName("You upvoted this question. 1 vote.");

  // Tab 2 still shows an enabled button from before. The server must ignore this second vote.
  await voteButton(tab2, text).click();
  await expect(voteButton(tab2, text)).toHaveAccessibleName("You upvoted this question. 1 vote.");

  // A different phone is a different device, so its vote counts.
  const otherPhone = await browser.newContext({ baseURL });
  const other = await otherPhone.newPage();
  await other.goto("/");
  await voteButton(other, text).click();
  await expect(voteButton(other, text)).toHaveAccessibleName("You upvoted this question. 2 votes.");

  await phone.close();
  await otherPhone.close();
});

test("puts the most-voted question first", async ({ page }) => {
  const first = unique("Asked first");
  const second = unique("Asked second");
  await page.goto("/");
  await ask(page, first);
  await ask(page, second);

  // Without votes the newest comes first. One vote moves the older question up.
  await voteButton(page, first).click();
  await expect(voteButton(page, first)).toHaveAccessibleName("You upvoted this question. 1 vote.");

  const texts = await page.locator("ol > li p.text-lead").allTextContents();
  expect(texts.indexOf(first)).toBeGreaterThanOrEqual(0);
  expect(texts.indexOf(first)).toBeLessThan(texts.indexOf(second));
});
