from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def _auth_header(email="phase5@example.com"):
    res = client.post(
        "/api/v1/auth/register",
        json={"name": "Phase5 User", "email": email, "password": "Password123!"},
    )
    assert res.status_code == 201
    return {"Authorization": f"Bearer {res.json()['token']}"}

def test_investments_liabilities_and_debt_simulator():
    hdr = _auth_header("wealth@example.com")
    inv = client.post(
        "/api/v1/investments",
        headers=hdr,
        json={"name": "Nifty 50 ETF", "assetType": "etf", "quantity": "10", "avgCost": "200", "currentPrice": "250"},
    )
    assert inv.status_code == 201
    assert inv.json()["unrealizedPL"] == 500.0

    l1 = client.post(
        "/api/v1/liabilities",
        headers=hdr,
        json={"name": "Personal Loan", "principal": "50000", "outstandingBalance": "30000", "interestRate": "14", "emi": "5000"},
    )
    assert l1.status_code == 201

    sim = client.post(
        "/api/v1/liabilities/simulate",
        headers=hdr,
        json={"strategy": "avalanche", "extraMonthlyPayment": "2000"},
    )
    assert sim.status_code == 200
    assert sim.json()["monthsToDebtFree"] > 0
    assert sim.json()["payoffOrder"] == ["Personal Loan"]

def test_document_vault_signature_check_and_idor_protection():
    hdr_a = _auth_header("doca@example.com")
    hdr_b = _auth_header("docb@example.com")

    bad = client.post(
        "/api/v1/documents",
        headers=hdr_a,
        data={"title": "Malicious", "category": "Identity", "pairId": "legal"},
        files={"file": ("evil.exe", b"MZ\x90\x00not-a-pdf", "application/octet-stream")},
    )
    assert bad.status_code == 400

    good = client.post(
        "/api/v1/documents",
        headers=hdr_a,
        data={"title": "PAN Card", "category": "Identity", "pairId": "legal"},
        files={"file": ("pan.pdf", b"%PDF-1.4\n1 0 obj\n%%EOF", "application/pdf")},
    )
    assert good.status_code == 201
    doc_id = good.json()["id"]

    assert client.get(f"/api/v1/documents/{doc_id}/download", headers=hdr_a).status_code == 200
    assert client.get(f"/api/v1/documents/{doc_id}/download", headers=hdr_b).status_code == 404
    assert client.delete(f"/api/v1/documents/{doc_id}", headers=hdr_a).status_code == 200

def test_intelligence_health_and_ask():
    hdr = _auth_header("intel@example.com")
    client.post(
        "/api/v1/transactions",
        headers=hdr,
        json={"title": "Salary", "type": "income", "amount": "50000", "category": "Salary", "pairId": "legal", "date": "2026-12-29"},
    )
    ov = client.get("/api/v1/intelligence/overview", headers=hdr)
    assert ov.status_code == 200
    assert 0 <= ov.json()["healthScore"] <= 100

    ask = client.post("/api/v1/intelligence/ask", headers=hdr, json={"question": "What is my net worth?"})
    assert ask.status_code == 200
    assert "net worth" in ask.json()["answer"].lower()
