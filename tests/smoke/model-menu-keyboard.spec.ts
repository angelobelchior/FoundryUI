import { expect, test } from "@playwright/test";
import { installFoundryMock } from "./helpers/installFoundryMock";

test("model menus support keyboard navigation and return focus", async ({ page }) => {
  await installFoundryMock(page, { language: "en", workspace: "chat" });
  await page.goto("/");
  await page.getByRole("button", { name: "New conversation" }).click();
  for (const label of ["Model", "Variant"]) {
    const trigger = page.getByRole("button", { name: label, exact: true });
    await trigger.focus();
    await trigger.press("ArrowDown");
    const menu = page.getByRole("menu", { name: label });
    await expect(menu).toBeVisible();
    await expect(menu.locator('[role^="menuitem"]:focus')).toHaveCount(1);
    await page.keyboard.press("End");
    await expect(menu.locator('[role^="menuitem"]:not(:disabled)').last()).toBeFocused();
    await page.keyboard.press("Home");
    await expect(menu.locator('[role^="menuitem"]:not(:disabled)').first()).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(trigger).toBeFocused();
  }
});

test("appearance choices use roving focus and arrow keys", async ({ page }) => {
  await installFoundryMock(page, { language: "en", workspace: "settings" });
  await page.goto("/");
  await page.getByRole("button", { name: "Appearance", exact: true }).click();
  const group = page.getByRole("radiogroup", { name: "Theme" });
  const radios = group.getByRole("radio");
  await expect(group.locator('[role="radio"][tabindex="0"]')).toHaveCount(1);
  const selected = group.getByRole("radio", { checked: true });
  await selected.focus();
  await page.keyboard.press("ArrowRight");
  await expect(group.getByRole("radio", { checked: true })).toBeFocused();
  await expect(group.locator('[role="radio"][tabindex="0"]')).toHaveCount(1);
  await page.keyboard.press("End");
  await expect(radios.last()).toBeFocused();
});
