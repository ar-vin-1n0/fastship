import re

import pytest
import requests

from flows import API, PASSWORD, api, bearer, email_address, email_link, mail_html, message_id, login, signup, verify


@pytest.mark.parametrize("role", ["seller", "partner"])
def test_account_lifecycle(role, account_zip):
    email = email_address()
    assert signup(role, email, account_zip)["email"] == email
    email_link(email, "Verify Your Account", f"/{role}/verify")
    first_id = message_id(email)
    assert "verif" in login(role, email, expected=401)["detail"].lower()
    mail_html(email, "Verify Your Account", exclude_id=first_id)
    verify(role, email)
    signup(role, email, account_zip, expected=409)
    login(role, email, password="incorrect", expected=404)
    headers = bearer(login(role, email)["access_token"])
    assert api("GET", f"/{role}/me", headers=headers).json()["email"] == email
    assert api("GET", f"/{role}/shipments", headers=headers).json() == []
    if role == "partner":
        assert api("POST", "/partner/", headers=headers, json={"max_handling_capacity": 7}).json()["max_handling_capacity"] == 7
        api("POST", "/partner/", 400, headers=headers, json={})
    api("GET", f"/{role}/logout", headers=headers)
    api("GET", f"/{role}/me", 401, headers=headers)


@pytest.mark.parametrize("role", ["seller", "partner"])
def test_reset_password(role, account_zip):
    email = email_address()
    signup(role, email, account_zip)
    verify(role, email)
    api("GET", f"/{role}/forgot_password", params={"email": email})
    url = email_link(email, "Password Reset", f"/{role}/reset_password_form")
    form = requests.get(url, timeout=5)
    assert form.ok
    action = re.search(r'<form action="([^"]+)"', form.text)[1]
    assert action.startswith(f"{API}/{role}/reset_password?")
    result = requests.post(action, data={"password": "Changed-Test123"}, timeout=5)
    assert result.ok
    login(role, email, password="Changed-Test123")
    login(role, email, password=PASSWORD, expected=404)
    api("GET", f"/{role}/forgot_password", params={"email": email_address()})


@pytest.mark.parametrize("role", ["seller", "partner"])
def test_auth_validation(role):
    api("GET", f"/{role}/verify", 400, params={"token": "invalid"})
    api("GET", f"/{role}/me", 401)
    api("GET", f"/{role}/shipments", 401)
    api("POST", f"/{role}/signup", 422, json={})
