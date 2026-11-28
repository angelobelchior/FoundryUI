import { expect, test } from "@playwright/test";
import { installFoundryMock } from "./helpers/installFoundryMock";

test("settings exposes named controls and keyboard-operable appearance options", async ({ page }) => {
  await installFoundryMock(page, { language: "en", workspace: "settings" });
  await page.goto("/");

  const navigation = page.getByRole("navigation", { name: "Settings" });
  await expect(page.getByRole("textbox", { name: "Server port" })).toBeVisible();
  await expect(page.getByRole("switch", { name: "Start when opening app" })).toBeVisible();
  await expect(page.getByRole("switch", { name: "Keep running when closing app" })).toBeVisible();

  await navigation.getByRole("button", { name: "Models" }).click();
  await expect(page.getByRole("textbox", { name: "Cache directory" })).toBeVisible();
  await navigation.getByRole("button", { name: "Speech" }).click();
  await expect(page.getByRole("textbox", { name: "Speech audio directory" })).toBeVisible();
  await navigation.getByRole("button", { name: "Appearance" }).click();
  const theme = page.getByRole("radiogroup", { name: "Theme" });
  const selected = theme.getByRole("radio", { checked: true });
  const initialLabel = await selected.textContent();
  await selected.focus();
  await page.keyboard.press("ArrowRight");
  await expect(theme.getByRole("radio", { checked: true })).not.toHaveText(initialLabel ?? "");
  await expect(theme.getByRole("radio", { checked: true })).toBeFocused();
});
