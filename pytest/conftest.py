import secrets
import subprocess

import pytest

from flows import bearer, email_address, login, signup, verify


def reserve_zip_code():
    # Reserve a fresh service area so the shipment goes to this run's partner.
    while True:
        code = 100000 + secrets.randbelow(900000)
        result = subprocess.run(
            ["docker", "compose", "exec", "-T", "db", "psql", "-U", "fastship",
             "-d", "fastship", "-Atq", "-v", "ON_ERROR_STOP=1", "-c",
             f"INSERT INTO location (zip_code) VALUES ({code}) ON CONFLICT DO NOTHING RETURNING zip_code"],
            capture_output=True, text=True, check=True,
        )
        if result.stdout.strip() == str(code):
            return code


@pytest.fixture(scope="session")
def zip_code():
    return reserve_zip_code()


@pytest.fixture(scope="session")
def account_zip():
    return reserve_zip_code()


@pytest.fixture(scope="session")
def users(zip_code):
    result = {}
    for role in ("seller", "partner"):
        email = email_address()
        signup(role, email, zip_code)
        verify(role, email)
        result[role] = bearer(login(role, email)["access_token"])
    return result
