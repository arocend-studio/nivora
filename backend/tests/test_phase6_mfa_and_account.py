from fastapi.testclient import TestClient
from app.core.security import _totp_at
from app.main import app
import time

client = TestClient(app)

def test_mfa_totp_recovery_audit_and_account_deletion():
    reg = client.post(
        "/api/v1/auth/register",
        json={"name": "MFA User", "email": "mfa@example.com", "password": "Password123!"},
    )
    assert reg.status_code == 201
    tok = reg.json()["token"]
    hdr = {"Authorization": f"Bearer {tok}"}

    setup = client.post("/api/v1/auth/mfa/setup", headers=hdr).json()
    secret = setup["secret"]
    recovery = setup["recoveryCodes"][0]

    bad_en = client.post("/api/v1/auth/mfa/enable", headers=hdr, json={"code": "000000"})
    assert bad_en.status_code == 400

    valid_code = _totp_at(secret, int(time.time() // 30))
    en = client.post("/api/v1/auth/mfa/enable", headers=hdr, json={"code": valid_code})
    assert en.status_code == 200 and en.json()["mfaEnabled"] is True

    no_mfa = client.post(
        "/api/v1/auth/login",
        json={"email": "mfa@example.com", "password": "Password123!"},
    )
    assert no_mfa.status_code == 403 and no_mfa.json()["detail"] == "MFA_REQUIRED"

    with_rec = client.post(
        "/api/v1/auth/login",
        json={"email": "mfa@example.com", "password": "Password123!", "mfaCode": recovery},
    )
    assert with_rec.status_code == 200

    logs = client.get("/api/v1/auth/audit-logs", headers=hdr)
    assert logs.status_code == 200 and len(logs.json()) >= 2

    bad_del = client.request("DELETE", "/api/v1/auth/account", headers=hdr, json={"password": "wrong"})
    assert bad_del.status_code == 400

    good_del = client.request("DELETE", "/api/v1/auth/account", headers=hdr, json={"password": "Password123!"})
    assert good_del.status_code == 200
    assert client.post("/api/v1/auth/login", json={"email": "mfa@example.com", "password": "Password123!"}).status_code == 401
