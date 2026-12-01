import re
import time
from html import unescape
from uuid import uuid4

import requests

API = "http://localhost:8000"
WEB = "http://localhost:5173"
MAIL = "http://localhost:8025"
PASSWORD = "Test-account-pass123"


def email_address():
    return f"pytest-{uuid4().hex}@example.com"


def api(method, path, expected=200, **kwargs):
    response = requests.request(method, API + path, timeout=15, **kwargs)
    assert response.status_code == expected, (method, path, response.status_code, response.text[:500])
    return response


def messages(email):
    result = requests.get(f"{MAIL}/api/v1/search", params={"query": f"to:{email}"}, timeout=5)
    result.raise_for_status()
    return result.json()["messages"]


def message_id(email):
    return messages(email)[0]["ID"]


def mail_html(email, subject, exclude_id=None):
    deadline = time.monotonic() + 25
    while time.monotonic() < deadline:
        for message in messages(email):
            if subject in message["Subject"] and message["ID"] != exclude_id:
                content = requests.get(f"{MAIL}/api/v1/message/{message['ID']}", timeout=5)
                content.raise_for_status()
                return content.json()["HTML"]
        time.sleep(0.4)
    raise AssertionError(f"No '{subject}' email for {email} in Mailpit")


def email_link(email, subject, path):
    html = mail_html(email, subject)
    links = [unescape(url) for url in re.findall(r'href="([^"]+)"', html)]
    return next(link for link in links if link.startswith(API + path + "?"))


def signup(role, email, zip_code, expected=200):
    body = {"name": "Test User", "email": email, "password": PASSWORD}
    if role == "seller":
        body.update(address="Test Street", zip_code=zip_code)
    else:
        body.update(serviceable_zip_codes=[zip_code], max_handling_capacity=5)
    return api("POST", f"/{role}/signup", expected, json=body).json()


def login(role, email, password=PASSWORD, expected=200):
    return api("POST", f"/{role}/token", expected, data={"username": email, "password": password}).json()


def verify(role, email):
    url = email_link(email, "Verify Your Account", f"/{role}/verify")
    response = requests.get(url, timeout=5)
    assert response.status_code == 200, response.text


def bearer(token):
    return {"Authorization": f"Bearer {token}"}
