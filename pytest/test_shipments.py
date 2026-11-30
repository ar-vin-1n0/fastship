import re
from urllib.parse import urlsplit
from uuid import uuid4

import pytest

from flows import api, email_address, email_link, mail_html


def submit(users, zip_code, recipient):
    return api("POST", "/shipment/", headers=users["seller"], json={
        "content": "Parcel", "weight": 2, "destination": zip_code, "client_contact_email": recipient,
    }).json()


def test_shipment_delivery_and_review(users, zip_code):
    email = email_address()
    shipment = submit(users, zip_code, email)
    query = {"id": shipment["id"]}
    assert shipment["timeline"][-1]["status"] == "placed"
    assert api("GET", "/shipment/", params=query).json()["id"] == shipment["id"]
    for role in ("seller", "partner"):
        assert shipment["id"] in [item["id"] for item in api("GET", f"/{role}/shipments", headers=users[role]).json()]
    assert "text/html" in api("GET", "/shipment/track", params=query).headers["Content-Type"]
    mail_html(email, "Order is Placed")
    for status in ("in_transit", "out_for_delivery"):
        updated = api("PATCH", "/shipment/", params=query, headers=users["partner"], json={"location": zip_code, "status": status})
        assert status in [event["status"] for event in updated.json()["timeline"]]
    api("PATCH", "/shipment/", 401, params=query, headers=users["partner"],
        json={"status": "delivered", "verification_code": "wrong"})
    html = mail_html(email, "Arriving Soon")
    code = re.search(r'Share (\d{6})', html)[1]
    delivered = api("PATCH", "/shipment/", params=query, headers=users["partner"], json={"status": "delivered", "verification_code": code})
    assert "delivered" in [event["status"] for event in delivered.json()["timeline"]]
    url = urlsplit(email_link(email, "Order is Delivered", "/shipment/review"))
    path = url.path + "?" + url.query
    assert "text/html" in api("GET", path).headers["Content-Type"]
    assert api("POST", path, data={"rating": 5, "comment": "On time"}).json()["detail"] == "Review submitted"


def test_shipment_cancel(users, zip_code):
    email = email_address()
    shipment = submit(users, zip_code, email)
    api("GET", "/shipment/cancel", params={"id": shipment["id"]}, headers=users["seller"])
    mail_html(email, "Order is Cancelled")
    result = api("GET", "/shipment/", params={"id": shipment["id"]})
    assert "cancelled" in [event["status"] for event in result.json()["timeline"]]


def test_shipment_tags(users, zip_code):
    shipment = submit(users, zip_code, email_address())
    query = {"id": shipment["id"], "tag_name": "fragile"}
    tagged = api("GET", "/shipment/tag", params=query, headers=users["seller"])
    assert [tag["name"] for tag in tagged.json()["tags"]] == ["fragile"]
    untagged = api("DELETE", "/shipment/tag", params=query, headers=users["seller"])
    assert untagged.json()["tags"] == []


@pytest.mark.parametrize("path", ["/shipment/", "/shipment/track"])
def test_missing_shipment(path):
    api("GET", path, 404, params={"id": str(uuid4())})


@pytest.mark.parametrize("path", ["/openapi.json", "/docs", "/docs/oauth2-redirect", "/redoc", "/scalar"])
def test_documentation_routes(path):
    assert api("GET", path).content
