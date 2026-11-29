import { expect, test, type Browser, type Page } from "@playwright/test";
import { ACCESS_HEADER, accessToken } from "./cloudflare-access";

// The traditional marriage on Friday 4 December is by personal invitation, so the site only says it
// is happening and who to call to join: the helpers, who are the RSVP contacts (Noblet, 29 Nov).

/** The note as shown: the page streams in, and until the swap a hidden copy can sit beside it. */
const note = (page: Page) => page.getByRole("region", { name: "Our traditional marriage" }).filter({ visible: true });

test("the home page and the RSVP form say who to call to join the traditional marriage", async ({ page }) => {
  await page.goto("/home?mode=before");
  const homeNote = note(page);
  await expect(homeNote).toContainText("Fri");
  await expect(homeNote).toContainText("By invitation");
  await expect(homeNote).toContainText("please call one of our RSVP contacts");
  await expect(homeNote.getByRole("link", { name: "Call Daniel Afriyie, 055 936 8495" })).toHaveAttribute(
    "href",
    "tel:+233559368495",
  );
  await expect(homeNote.getByRole("link", { name: "WhatsApp Prince Brobbey" })).toHaveAttribute(
    "href",
    "https://wa.me/233551519910",
  );
  // It comes after the two celebrations, and has nothing to add to a calendar.
  await expect(homeNote.getByRole("link", { name: "Add to calendar" })).toHaveCount(0);

  // On the day, the traditional marriage is behind us.
  await page.goto("/home?mode=day");
  await expect(page.getByRole("heading", { name: "The celebrations" }).filter({ visible: true })).toBeVisible();
  await expect(page.getByText("Our traditional marriage")).toHaveCount(0);

  await page.goto("/rsvp");
  const formNote = note(page);
  await expect(formNote).toContainText("There is no need to reply for it in this form.");
  await expect(formNote.getByRole("link", { name: "Call Edward Asamoah, 024 417 3796" })).toBeVisible();
  // Not a question: the two celebrations are still the only choices.
  await expect(page.getByRole("radio", { name: "Joyfully accept" })).toHaveCount(2);
});

async function signedIn(browser: Browser, baseURL: string | undefined) {
  const context = await browser.newContext({ baseURL, extraHTTPHeaders: { [ACCESS_HEADER]: await accessToken() } });
  return { page: await context.newPage(), done: () => context.close() };
}

async function saveTraditional(page: Page, change: (form: Page) => Promise<void>) {
  await page.goto("/admin/content/traditional");
  await page.waitForLoadState("networkidle");
  await change(page);
  await page.getByRole("button", { name: "Save traditional marriage" }).click();
  await expect(page.getByText("Saved. Guests see it now.")).toBeVisible();
}

test("the couple edit the note or hide it in the admin, and guests see the change", async ({ browser, baseURL }) => {
  const { page, done } = await signedIn(browser, baseURL);
  try {
    await saveTraditional(page, (form) =>
      form.getByLabel("Note", { exact: true }).fill("E2E: call us to join the knocking."),
    );
    await page.goto("/home?mode=before");
    await expect(note(page)).toContainText("E2E: call us to join the knocking.");

    await saveTraditional(page, (form) => form.getByLabel("Hide the note from the site").check());
    await page.goto("/home?mode=before");
    await expect(page.getByRole("heading", { name: "The celebrations" }).filter({ visible: true })).toBeVisible();
    await expect(page.getByText("Our traditional marriage")).toHaveCount(0);
    await page.goto("/rsvp");
    await expect(page.getByRole("radio", { name: "Joyfully accept" }).first()).toBeVisible();
    await expect(page.getByText("Our traditional marriage")).toHaveCount(0);
  } finally {
    // Later tests expect the built-in note.
    await saveTraditional(page, async (form) => {
      await form
        .getByLabel("Note", { exact: true })
        .fill(
          "Invitations went out personally to family and close friends. If you would like to join us, please call one of our RSVP contacts.",
        );
      await form.getByLabel("Hide the note from the site").uncheck();
    });
    await done();
  }
});
