from datetime import date, timedelta
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def _auth_header(email="phase4@example.com"):
    res = client.post(
        "/api/v1/auth/register",
        json={"name": "Phase4 User", "email": email, "password": "Password123!"},
    )
    assert res.status_code == 201
    return {"Authorization": f"Bearer {res.json()['token']}"}

def test_budgets_thresholds_and_notifications():
    hdr = _auth_header("budget@example.com")
    b = client.post(
        "/api/v1/budgets",
        headers=hdr,
        json={"category": "Dining", "period": "monthly", "pairId": "casual", "limitAmount": "1000.00", "alertThresholdPct": 75},
    )
    assert b.status_code == 201

    client.post(
        "/api/v1/transactions",
        headers=hdr,
        json={"title": "Dinner", "type": "expense", "amount": "800.00", "category": "Dining", "pairId": "casual", "date": date.today().isoformat()},
    )
    budgets = client.get("/api/v1/budgets", headers=hdr).json()
    assert budgets[0]["pctUsed"] == 80
    assert budgets[0]["alertLevel"] == "75%"
    assert budgets[0]["thresholdBreached"] is True

    notifs = client.get("/api/v1/notifications", headers=hdr).json()
    assert any("Dining" in n["title"] for n in notifs)

def test_subscriptions_manual_reconciliation_and_calendar():
    hdr = _auth_header("sub@example.com")
    acc = client.post(
        "/api/v1/accounts",
        headers=hdr,
        json={"name": "Checking", "accountType": "savings", "openingBalance": "5000.00"},
    ).json()
    due_soon = (date.today() + timedelta(days=2)).isoformat()
    sub = client.post(
        "/api/v1/subscriptions",
        headers=hdr,
        json={
            "name": "Cloud Host",
            "amount": "500.00",
            "frequency": "monthly",
            "pairId": "casual",
            "nextRenewalDate": due_soon,
            "accountId": acc["id"],
        },
    )
    assert sub.status_code == 201
    sid = sub.json()["id"]
    assert sub.json()["annualEquivalent"] == 6000.0

    cal = client.get("/api/v1/calendar", headers=hdr).json()
    assert len(cal) == 1 and cal[0]["title"] == "Cloud Host"

    rec = client.post(f"/api/v1/subscriptions/{sid}/record-payment", headers=hdr)
    assert rec.status_code == 200
    assert rec.json()["nextRenewalDate"] > due_soon

    ws = client.get("/api/v1/workspace", headers=hdr).json()
    assert ws["accounts"][0]["currentBalance"] == 4500.0

def test_reports_summary_breaks_down_category_and_pair():
    hdr = _auth_header("rep@example.com")
    client.post(
        "/api/v1/transactions",
        headers=hdr,
        json={"title": "Tax", "type": "expense", "amount": "1200", "category": "Tax", "pairId": "legal", "date": "2026-12-29"},
    )
    client.post(
        "/api/v1/transactions",
        headers=hdr,
        json={"title": "Game", "type": "expense", "amount": "300", "category": "Gaming", "pairId": "casual", "date": "2026-12-29"},
    )
    rep = client.get("/api/v1/reports/summary", headers=hdr).json()
    assert rep["totals"]["expenses"] == 1500.0
    assert len(rep["byCategory"]) == 2
