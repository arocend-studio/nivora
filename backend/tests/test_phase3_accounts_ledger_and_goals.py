from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def _auth_header(email="phase3@example.com"):
    res = client.post(
        "/api/v1/auth/register",
        json={"name": "Phase3 User", "email": email, "password": "Password123!"},
    )
    assert res.status_code == 201
    return {"Authorization": f"Bearer {res.json()['token']}"}

def test_accounts_and_transfer_accounting_correctness():
    hdr = _auth_header("acct1@example.com")

    a1 = client.post(
        "/api/v1/accounts",
        headers=hdr,
        json={"name": "HDFC Savings", "accountType": "savings", "openingBalance": "10000.00", "pairId": "legal"},
    )
    a2 = client.post(
        "/api/v1/accounts",
        headers=hdr,
        json={"name": "Cash Wallet", "accountType": "cash", "openingBalance": "1000.00", "pairId": "casual"},
    )
    assert a1.status_code == 201 and a2.status_code == 201
    id1, id2 = a1.json()["id"], a2.json()["id"]

    t_inc = client.post(
        "/api/v1/transactions",
        headers=hdr,
        json={
            "title": "Salary",
            "type": "income",
            "amount": "5000.00",
            "category": "Salary",
            "pairId": "legal",
            "date": "2026-12-29",
            "destinationAccountId": id1,
        },
    )
    assert t_inc.status_code == 201

    t_trf = client.post(
        "/api/v1/transactions",
        headers=hdr,
        json={
            "title": "ATM Withdrawal",
            "type": "transfer",
            "amount": "2000.00",
            "category": "Transfer",
            "pairId": "legal",
            "date": "2026-12-29",
            "sourceAccountId": id1,
            "destinationAccountId": id2,
        },
    )
    assert t_trf.status_code == 201

    summary = client.get("/api/v1/dashboard/summary", headers=hdr).json()
    assert summary["totalIncome"] == 5000.0
    assert summary["totalExpenses"] == 0.0
    assert summary["totalAssets"] == 16000.0

    ws = client.get("/api/v1/workspace", headers=hdr).json()
    bal_map = {a["id"]: a["currentBalance"] for a in ws["accounts"]}
    assert bal_map[id1] == 13000.0
    assert bal_map[id2] == 3000.0

    del_trf = client.delete(f"/api/v1/transactions/{t_trf.json()['id']}", headers=hdr)
    assert del_trf.status_code == 200
    ws2 = client.get("/api/v1/workspace", headers=hdr).json()
    bal_map2 = {a["id"]: a["currentBalance"] for a in ws2["accounts"]}
    assert bal_map2[id1] == 15000.0
    assert bal_map2[id2] == 1000.0

def test_idempotency_key_prevents_duplicate_transaction():
    hdr = _auth_header("idem@example.com")
    payload = {
        "title": "Rent",
        "type": "expense",
        "amount": "8000.00",
        "category": "Housing",
        "pairId": "legal",
        "date": "2026-12-29",
        "idempotencyKey": "rent-dec-2026",
    }
    r1 = client.post("/api/v1/transactions", headers=hdr, json=payload)
    r2 = client.post("/api/v1/transactions", headers=hdr, json=payload)
    assert r1.status_code == 201 and r2.status_code == 201
    assert r1.json()["id"] == r2.json()["id"]

def test_onboarding_vault_archive_and_goal_lifecycle():
    hdr = _auth_header("onb@example.com")
    ob = client.post(
        "/api/v1/onboarding/complete",
        headers=hdr,
        json={
            "currency": "INR",
            "timezone": "Asia/Kolkata",
            "initialAccount": {"name": "Primary Bank", "accountType": "savings", "openingBalance": "25000"},
        },
    )
    assert ob.status_code == 200
    assert ob.json()["user"]["onboardingCompleted"] is True
    assert len(ob.json()["accounts"]) == 1

    v = client.post(
        "/api/v1/vault",
        headers=hdr,
        json={"title": "Old App", "website": "https://old.example.com", "category": "Social", "pairId": "casual"},
    )
    vid = v.json()["id"]
    arch = client.put(f"/api/v1/vault/{vid}", headers=hdr, json={"isArchived": True})
    assert arch.status_code == 200 and arch.json()["isArchived"] is True

    g = client.post("/api/v1/goals", headers=hdr, json={"title": "Laptop", "targetAmount": "50000"})
    gid = g.json()["id"]
    paused = client.put(f"/api/v1/goals/{gid}", headers=hdr, json={"status": "paused"})
    assert paused.status_code == 200 and paused.json()["status"] == "paused"
    assert client.delete(f"/api/v1/goals/{gid}", headers=hdr).status_code == 200
