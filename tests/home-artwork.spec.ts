import { expect, test } from "@playwright/test"
import { fixtureOrigin } from "./fixture-origin.js"

test("Home covers follow the selected profile and retain rounded outlines", async ({
  page,
  request,
}) => {
  await request.post(`${fixtureOrigin}/__test/reset`)
  await page.goto("/")
  const rail = page.getByLabel("Profile selection", { exact: true })
  const cover = rail.locator("img")
  const profiles = [
    ["D-Flow / default", "d-flow"],
    ["80's Espresso", "80s-espresso"],
    ["Easy blooming — active pressure decline", "easy-blooming"],
    ["Rao Allongé", "rao-allonge"],
    ["Gentle & sweet", "gentle-sweet"],
  ]
  for (const [width, height] of [
    [1340, 800],
    [1007, 601],
    [800, 480],
  ]) {
    await page.setViewportSize({ width, height })
    for (const [name, file] of profiles) {
      const favorite = rail.getByRole("button", {
        name: `Select ${name}`,
        exact: true,
      })
      await expect(favorite).toBeEnabled()
      if ((await favorite.getAttribute("aria-pressed")) !== "true")
        await favorite.click()
      await expect(favorite).toHaveAttribute("aria-pressed", "true")
      await expect(cover).toHaveAttribute("src", new RegExp(`/${file}-`))
      await cover.evaluate((image: HTMLImageElement) => image.decode())
      await expect(cover).toHaveCSS("border-radius", "8px")
      await expect(cover).toHaveCSS("object-fit", "cover")
      await expect(cover).toBeInViewport({ ratio: 1 })
      expect((await favorite.boundingBox())!.height).toBeGreaterThanOrEqual(44)
      await page.screenshot({ path: `artifacts/artwork/${width}-${file}.png` })
    }
  }
})
