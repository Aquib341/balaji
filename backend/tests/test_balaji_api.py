import os
import requests
import pytest

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', 'https://balaji-namkeen.preview.emergentagent.com').rstrip('/')

EXPECTED_PRODUCTS = {
    "chanachur": (120, 95),
    "mix-namkeen": (140, 110),
    "lite-chira-mixture": (130, 100),
    "sev": (160, 125),
    "special-jhal-mixture": (150, 120),
}


def test_root():
    r = requests.get(f"{BASE_URL}/api/")
    assert r.status_code == 200
    assert "Balaji" in r.json().get("message", "")


def test_products_list():
    r = requests.get(f"{BASE_URL}/api/products")
    assert r.status_code == 200
    data = r.json()
    assert isinstance(data, list) and len(data) == 5
    by_id = {p["id"]: p for p in data}
    for pid, (retail, ws) in EXPECTED_PRODUCTS.items():
        assert pid in by_id, f"Missing {pid}"
        assert by_id[pid]["retail"] == retail
        assert by_id[pid]["wholesale"] == ws
        assert by_id[pid]["unit"] == "kg"


def test_inquiry_missing_name():
    r = requests.post(f"{BASE_URL}/api/inquiries", json={"name": "", "phone": "9999999999"})
    assert r.status_code == 400


def test_inquiry_missing_phone():
    r = requests.post(f"{BASE_URL}/api/inquiries", json={"name": "TEST_User", "phone": ""})
    assert r.status_code == 400


def test_inquiry_create_and_list():
    payload = {
        "name": "TEST_Distributor",
        "business": "TEST_Bazaar",
        "phone": "+91 9999999999",
        "email": "test_buyer@example.com",
        "product": "Chanachur",
        "quantity": "60 kg",
        "message": "TEST inquiry from automated suite",
    }
    r = requests.post(f"{BASE_URL}/api/inquiries", json=payload)
    assert r.status_code == 200
    created = r.json()
    assert created["name"] == payload["name"]
    assert created["phone"] == payload["phone"]
    assert "id" in created and "created_at" in created

    rl = requests.get(f"{BASE_URL}/api/inquiries")
    assert rl.status_code == 200
    items = rl.json()
    assert any(i.get("id") == created["id"] for i in items), "Created inquiry not found in list"
