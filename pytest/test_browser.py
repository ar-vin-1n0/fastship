import os

import pytest
from playwright.sync_api import expect, sync_playwright

from flows import PASSWORD, WEB, email_address, email_link


@pytest.mark.parametrize("role", ["seller", "partner"])
def test_signup_verify_login_in_browser(role, account_zip):
    email = email_address()
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
        page = browser.new_page()
        page.goto(f"{WEB}/{role}/signup")
        fields = {"name": "Browser User", "email": email, "password": PASSWORD}
        if role == "seller":
            fields.update(address="Main Street", zip_code="10001")
        else:
            fields.update(serviceable_zip_codes=str(account_zip), max_handling_capacity="3")
        for name, value in fields.items():
            page.locator(f'input[name="{name}"]').fill(value)
        page.locator('button[type="submit"]').click()
        expect(page).to_have_url(f"{WEB}/{role}/login")
        link = email_link(email, "Verify Your Account", f"/{role}/verify")
        response = page.goto(link)
        assert response.status == 200
        page.goto(f"{WEB}/{role}/login")
        page.get_by_label("Email").fill(email)
        page.get_by_label("Password", exact=True).fill(PASSWORD)
        page.locator('button[type="submit"]').click()
        expect(page).to_have_url(WEB + "/dashboard")
        expect(page.get_by_text("Total Shipments")).to_be_visible()
        page.goto(WEB + "/account")
        expect(page.locator("#email")).to_have_value(email)
        page.get_by_role("button", name="Log Out").click()
        expect(page).to_have_url(WEB + "/")
        browser.close()
