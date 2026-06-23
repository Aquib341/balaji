import os
import uuid
import requests

BASE_URL = os.environ['REACT_APP_BACKEND_URL'].rstrip('/')
ADMIN_EMAIL = "admin@balajifoodproducts.com"
ADMIN_PASSWORD = "Balaji@1999"

EXPECTED_PRODUCTS = {
    "chanachur": (120, 95),
    "mix-namkeen": (140, 110),
    "lite-chira-mixture": (130, 100),
    "sev": (160, 125),
    "special-jhal-mixture": (150, 120),
}


# ---------- helpers ----------
def _login(email=ADMIN_EMAIL, password=ADMIN_PASSWORD):
    return requests.post(f"{BASE_URL}/api/auth/login", json={"email": email, "password": password})


def _admin_headers():
    r = _login()
    assert r.status_code == 200, r.text
    return {"Authorization": f"Bearer {r.json()['token']}"}


# ---------- public ----------
def test_root():
    r = requests.get(f"{BASE_URL}/api/")
    assert r.status_code == 200 and "Balaji" in r.json().get("message", "")


def test_products_list_public():
    r = requests.get(f"{BASE_URL}/api/products")
    assert r.status_code == 200
    data = r.json()
    assert isinstance(data, list) and len(data) >= 5
    by_id = {p["id"]: p for p in data}
    for pid, (retail, ws) in EXPECTED_PRODUCTS.items():
        assert pid in by_id
        assert by_id[pid]["retail"] == retail
        assert by_id[pid]["wholesale"] == ws


# ---------- auth ----------
def test_login_success_sets_cookie_and_token():
    r = _login()
    assert r.status_code == 200
    data = r.json()
    assert data["email"] == ADMIN_EMAIL and data["role"] == "admin"
    assert isinstance(data.get("token"), str) and len(data["token"]) > 20
    assert "access_token" in r.cookies


def test_login_wrong_password():
    r = _login(password="wrong-pass")
    assert r.status_code == 401


def test_me_with_bearer():
    h = _admin_headers()
    r = requests.get(f"{BASE_URL}/api/auth/me", headers=h)
    assert r.status_code == 200
    assert r.json()["email"] == ADMIN_EMAIL


def test_me_without_auth():
    r = requests.get(f"{BASE_URL}/api/auth/me")
    assert r.status_code == 401


# ---------- products admin CRUD ----------
def test_products_admin_crud():
    h = _admin_headers()
    name = f"TEST_Prod_{uuid.uuid4().hex[:6]}"
    payload = {"name": name, "subtitle": "test", "description": "d",
               "retail": 99, "wholesale": 80, "unit": "kg", "flavorNotes": ["a", "b"]}

    # unauth create -> 401
    assert requests.post(f"{BASE_URL}/api/products", json=payload).status_code == 401

    # admin create
    rc = requests.post(f"{BASE_URL}/api/products", json=payload, headers=h)
    assert rc.status_code == 200, rc.text
    pid = rc.json()["id"]

    # appears in list
    rl = requests.get(f"{BASE_URL}/api/products")
    assert any(p["id"] == pid for p in rl.json())

    # update
    ru = requests.put(f"{BASE_URL}/api/products/{pid}",
                     json={**payload, "retail": 150}, headers=h)
    assert ru.status_code == 200 and ru.json()["retail"] == 150

    # delete
    rd = requests.delete(f"{BASE_URL}/api/products/{pid}", headers=h)
    assert rd.status_code == 200
    # gone
    assert not any(p["id"] == pid for p in requests.get(f"{BASE_URL}/api/products").json())


# ---------- orders ----------
def test_orders_public_create_and_admin_list_and_status():
    h = _admin_headers()
    payload = {
        "customer_name": "TEST_Customer",
        "business": "TEST_Biz",
        "phone": "+91 9999999999",
        "email": "test_buyer@example.com",
        "address": "Test Address",
        "city": "Raniganj",
        "pincode": "713347",
        "notes": "auto",
        "items": [
            {"product_id": "chanachur", "name": "Chanachur",
             "qty": 2, "rate": 120, "amount": 240},
            {"product_id": "sev", "name": "Sev",
             "qty": 1, "rate": 160, "amount": 160},
        ],
    }
    rc = requests.post(f"{BASE_URL}/api/orders", json=payload)
    assert rc.status_code == 200, rc.text
    order = rc.json()
    assert order["total"] == 400 and order["status"] == "new"
    oid = order["id"]

    # validation: missing items
    rb = requests.post(f"{BASE_URL}/api/orders",
                       json={**payload, "items": []})
    assert rb.status_code == 400

    # list requires admin
    assert requests.get(f"{BASE_URL}/api/orders").status_code == 401
    rl = requests.get(f"{BASE_URL}/api/orders", headers=h)
    assert rl.status_code == 200
    assert any(o["id"] == oid for o in rl.json())

    # patch status
    rp = requests.patch(f"{BASE_URL}/api/orders/{oid}",
                        json={"status": "confirmed"}, headers=h)
    assert rp.status_code == 200 and rp.json()["status"] == "confirmed"

    # unauth patch
    assert requests.patch(
        f"{BASE_URL}/api/orders/{oid}",
        json={"status": "shipped"}).status_code == 401


def test_inquiry_validation_and_create():
    assert requests.post(f"{BASE_URL}/api/inquiries",
                         json={"name": "", "phone": "9"}).status_code == 400
    r = requests.post(f"{BASE_URL}/api/inquiries",
                      json={"name": "TEST_Q", "phone": "+91 9", "message": "hi"})
    assert r.status_code == 200 and r.json()["name"] == "TEST_Q"
