import { test, expect } from "@playwright/test";

const TEST_EMAIL = "e2e@habittracker.test";
const TEST_PASSWORD = "testpass123";

// Helper: clear localStorage
async function clearStorage(page: any) {
  await page.evaluate(() => localStorage.clear());
}

// Helper: create a user and session in localStorage
async function seedUser(page: any, email: string, password: string) {
  await page.evaluate(
    ({ email, password }: { email: string; password: string }) => {
      const userId = "e2e-user-" + Date.now();
      const users = [
        {
          id: userId,
          email,
          password,
          createdAt: new Date().toISOString(),
        },
      ];
      localStorage.setItem("habit-tracker-users", JSON.stringify(users));
      return userId;
    },
    { email, password }
  );
}

async function seedSession(page: any, email: string) {
  await page.evaluate((email: string) => {
    const users = JSON.parse(
      localStorage.getItem("habit-tracker-users") ?? "[]"
    );
    const user = users.find((u: any) => u.email === email);
    if (user) {
      localStorage.setItem(
        "habit-tracker-session",
        JSON.stringify({ userId: user.id, email: user.email })
      );
    }
  }, email);
}

test.describe("Habit Tracker app", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await clearStorage(page);
  });

  test("shows the splash screen and redirects unauthenticated users to /login", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.getByTestId("splash-screen")).toBeVisible();
    await expect(page).toHaveURL("/login", { timeout: 4000 });
  });

  test("redirects authenticated users from / to /dashboard", async ({
    page,
  }) => {
    await page.goto("/");
    await seedUser(page, TEST_EMAIL, TEST_PASSWORD);
    await seedSession(page, TEST_EMAIL);
    await page.goto("/");
    await expect(page).toHaveURL("/dashboard", { timeout: 4000 });
  });

  test("prevents unauthenticated access to /dashboard", async ({ page }) => {
    await page.goto("/dashboard");
    await expect(page).toHaveURL("/login", { timeout: 4000 });
  });

  test("signs up a new user and lands on the dashboard", async ({ page }) => {
    await page.goto("/signup");
    await page.getByTestId("auth-signup-email").fill("newuser@test.com");
    await page.getByTestId("auth-signup-password").fill("newpass123");
    await page.getByTestId("auth-signup-submit").click();
    await expect(page).toHaveURL("/dashboard", { timeout: 5000 });
    await expect(page.getByTestId("dashboard-page")).toBeVisible();
  });

  test("logs in an existing user and loads only that user's habits", async ({
    page,
  }) => {
    // Seed two users with separate habits
    await page.goto("/");
    await page.evaluate(() => {
      const u1 = { id: "u1", email: "alice@test.com", password: "pw1", createdAt: new Date().toISOString() };
      const u2 = { id: "u2", email: "bob@test.com", password: "pw2", createdAt: new Date().toISOString() };
      localStorage.setItem("habit-tracker-users", JSON.stringify([u1, u2]));
      const habits = [
        { id: "h1", userId: "u1", name: "Alice Habit", description: "", frequency: "daily", createdAt: new Date().toISOString(), completions: [] },
        { id: "h2", userId: "u2", name: "Bob Habit", description: "", frequency: "daily", createdAt: new Date().toISOString(), completions: [] },
      ];
      localStorage.setItem("habit-tracker-habits", JSON.stringify(habits));
    });

    await page.goto("/login");
    await page.getByTestId("auth-login-email").fill("alice@test.com");
    await page.getByTestId("auth-login-password").fill("pw1");
    await page.getByTestId("auth-login-submit").click();
    await expect(page).toHaveURL("/dashboard", { timeout: 5000 });

    await expect(page.getByTestId("habit-card-alice-habit")).toBeVisible();
    await expect(page.getByTestId("habit-card-bob-habit")).not.toBeVisible();
  });

  test("creates a habit from the dashboard", async ({ page }) => {
    await page.goto("/");
    await seedUser(page, TEST_EMAIL, TEST_PASSWORD);
    await seedSession(page, TEST_EMAIL);
    await page.goto("/dashboard");
    await expect(page.getByTestId("dashboard-page")).toBeVisible();

    await page.getByTestId("create-habit-button").click();
    await page.getByTestId("habit-name-input").fill("Drink Water");
    await page.getByTestId("habit-save-button").click();

    await expect(page.getByTestId("habit-card-drink-water")).toBeVisible({
      timeout: 3000,
    });
  });

  test("completes a habit for today and updates the streak", async ({
    page,
  }) => {
    await page.goto("/");
    await seedUser(page, TEST_EMAIL, TEST_PASSWORD);
    await seedSession(page, TEST_EMAIL);
    await page.goto("/dashboard");

    await page.getByTestId("create-habit-button").click();
    await page.getByTestId("habit-name-input").fill("Morning Run");
    await page.getByTestId("habit-save-button").click();
    await expect(page.getByTestId("habit-card-morning-run")).toBeVisible();

    const streak = page.getByTestId("habit-streak-morning-run");
    await expect(streak).toContainText("0");

    await page.getByTestId("habit-complete-morning-run").click();
    await expect(streak).toContainText("1");
  });

  test("persists session and habits after page reload", async ({ page }) => {
    await page.goto("/");
    await seedUser(page, TEST_EMAIL, TEST_PASSWORD);
    await seedSession(page, TEST_EMAIL);
    await page.goto("/dashboard");

    await page.getByTestId("create-habit-button").click();
    await page.getByTestId("habit-name-input").fill("Journal");
    await page.getByTestId("habit-save-button").click();
    await expect(page.getByTestId("habit-card-journal")).toBeVisible();

    // Reload
    await page.reload();
    await expect(page).toHaveURL("/dashboard", { timeout: 5000 });
    await expect(page.getByTestId("habit-card-journal")).toBeVisible();
  });

  test("logs out and redirects to /login", async ({ page }) => {
    await page.goto("/");
    await seedUser(page, TEST_EMAIL, TEST_PASSWORD);
    await seedSession(page, TEST_EMAIL);
    await page.goto("/dashboard");
    await expect(page.getByTestId("dashboard-page")).toBeVisible();

    await page.getByTestId("auth-logout-button").click();
    await expect(page).toHaveURL("/login", { timeout: 4000 });
  });

  test("loads the cached app shell when offline after the app has been loaded once", async ({
    page,
    context,
  }) => {
    // Load while online to prime cache
    await page.goto("/login");
    await expect(page.getByTestId("auth-login-submit")).toBeVisible();

    // Wait for service worker to install
    await page.waitForTimeout(1500);

    // Go offline
    await context.setOffline(true);

    // Navigate — should load from cache without crashing
    await page.goto("/login");
    // Should not show a browser error page
    const title = await page.title();
    expect(title).not.toBe("");
    // The page should not hard crash (no "ERR_" in the body text from browser errors)
    const body = await page.locator("body").textContent();
    expect(body).not.toMatch(/ERR_INTERNET_DISCONNECTED|ERR_CONNECTION_REFUSED/);

    await context.setOffline(false);
  });
});
