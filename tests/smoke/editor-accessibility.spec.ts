import { expect, test } from "@playwright/test";
import { installFoundryMock } from "./helpers/installFoundryMock";
import { openProjectTestSession } from "./helpers/projectTestSession";

test("editor tabs and resize separator work with the keyboard", async ({ page }) => {
  await installFoundryMock(page, {
    language: "en",
    projectFiles: { "first.md": "First file", "second.md": "Second file" },
    projects: {
      entries: [{ id: 21, name: "Research", folderPath: "/Users/demo/Research", bindingRevision: 1, availability: "available" }],
      conversations: [{ title: "Research notes", projectId: 21 }],
    },
  });
  await openProjectTestSession(page);
  await page.getByRole("button", { name: "Projects", exact: true }).click();
  await page.getByRole("button", { name: /Research.*Users/ }).click();
  await page.getByText("Project files", { exact: true }).click();
  await page.getByRole("button", { name: "first.md" }).dblclick();
  await page.getByRole("button", { name: "second.md" }).dblclick();

  const first = page.getByRole("tab", { name: "first.md" });
  const second = page.getByRole("tab", { name: "second.md" });
  await expect(second).toHaveAttribute("aria-selected", "true");
  await second.focus();
  await page.keyboard.press("ArrowLeft");
  await expect(first).toBeFocused();
  await expect(first).toHaveAttribute("aria-selected", "true");
  const panelId = await first.getAttribute("aria-controls");
  await expect(page.locator(`[id="${panelId}"]`)).toBeVisible();
  await page.keyboard.press("End");
  await expect(second).toBeFocused();
  await expect(second).toHaveAttribute("aria-selected", "true");

  const separator = page.getByRole("separator", { name: "Resize editor" });
  const initial = Number(await separator.getAttribute("aria-valuenow"));
  await separator.focus();
  await page.keyboard.press("ArrowRight");
  await expect(separator).toHaveAttribute("aria-valuenow", String(initial + 20));
  await page.keyboard.press("Home");
  await expect(separator).toHaveAttribute("aria-valuenow", "260");
  await page.keyboard.press("End");
  await expect(separator).toHaveAttribute("aria-valuenow", "960");
});
