from playwright.sync_api import sync_playwright, expect

def run(playwright):
    browser = playwright.chromium.launch(headless=True)
    context = browser.new_context()
    page = context.new_page()

    try:
        # 1. Navigate to the sign-in page
        page.goto("http://localhost:3000/auth/signin")

        # 2. Fill in the credentials
        page.get_by_label("Email").fill("admin@test.com")
        page.get_by_label("Password").fill("password")

        # 3. Click the sign-in button
        page.get_by_role("button", name="Sign In").click()

        # 4. Wait for navigation and assert dashboard is loaded
        expect(page).to_have_url("http://localhost:3000/dashboard")
        expect(page.get_by_text("Welcome back, Admin User")).to_be_visible()

        # 5. Take a screenshot
        page.screenshot(path="jules-scratch/verification/login_verification.png")

        print("Test passed and screenshot taken.")

    except Exception as e:
        print(f"Test failed: {e}")
        page.screenshot(path="jules-scratch/verification/login_verification_error.png")

    finally:
        browser.close()

with sync_playwright() as playwright:
    run(playwright)
