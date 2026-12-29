import os
import tempfile
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

_tmp_db = tempfile.NamedTemporaryFile(suffix=".db", delete=False)
_tmp_db.close()
os.environ["DATABASE_URL"] = f"sqlite:///{_tmp_db.name}"
os.environ["JWT_SECRET"] = "test-suite-secret-key-32-chars-minimum"

from app.database import Base, get_db  # noqa: E402
from app.main import app  # noqa: E402
from app.models import User  # noqa: E402
from app.services.auth_service import create_password_reset  # noqa: E402

_engine = create_engine(os.environ["DATABASE_URL"], connect_args={"check_same_thread": False})
_TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=_engine)

def _override_get_db():
    db = _TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()

app.dependency_overrides[get_db] = _override_get_db

@pytest.fixture(autouse=True)
def reset_db():
    Base.metadata.drop_all(bind=_engine)
    Base.metadata.create_all(bind=_engine)
    yield

client = TestClient(app)

def _register(name="Alice", email="alice@example.com", password="Password123!"):
    return client.post("/api/v1/auth/register", json={"name": name, "email": email, "password": password})

def test_register_argon2_and_workspace_isolation():
    res = _register()
    assert res.status_code == 201
    token = res.json()["token"]

    db = _TestingSessionLocal()
    user = db.query(User).filter(User.email == "alice@example.com").first()
    assert user.password_hash.startswith("$argon2")
    db.close()

    ws = client.get("/api/v1/workspace", headers={"Authorization": f"Bearer {token}"})
    assert ws.status_code == 200
    assert len(ws.json()["pairs"]) == 2

def test_session_revocation_on_logout():
    res = _register()
    token = res.json()["token"]
    headers = {"Authorization": f"Bearer {token}"}

    assert client.get("/api/v1/auth/me", headers=headers).status_code == 200
    assert client.post("/api/v1/auth/logout", headers=headers).status_code == 200
    assert client.get("/api/v1/auth/me", headers=headers).status_code == 401

def test_refresh_token_rotation_blocks_reuse():
    res = _register()
    assert "nivora_refresh" in res.cookies
    old_refresh = res.cookies["nivora_refresh"]

    r1 = client.post("/api/v1/auth/refresh", cookies={"nivora_refresh": old_refresh})
    assert r1.status_code == 200
    new_refresh = r1.cookies["nivora_refresh"]
    assert new_refresh != old_refresh

    r2 = client.post("/api/v1/auth/refresh", cookies={"nivora_refresh": old_refresh})
    assert r2.status_code == 401

def test_single_use_password_reset_revokes_sessions():
    reg = _register()
    token = reg.json()["token"]

    db = _TestingSessionLocal()
    raw_reset = create_password_reset(db, "alice@example.com")
    db.close()
    assert raw_reset is not None

    confirm = client.post(
        "/api/v1/auth/password-reset/confirm",
        json={"token": raw_reset, "newPassword": "NewPassword456!"},
    )
    assert confirm.status_code == 200

    assert client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {token}"}).status_code == 401
    reuse = client.post(
        "/api/v1/auth/password-reset/confirm",
        json={"token": raw_reset, "newPassword": "AnotherPassword789!"},
    )
    assert reuse.status_code == 400

    login = client.post(
        "/api/v1/auth/login",
        json={"email": "alice@example.com", "password": "NewPassword456!"},
    )
    assert login.status_code == 200

def test_idor_prevents_cross_user_access():
    a_tok = _register("Alice", "alice@example.com", "Password123!").json()["token"]
    b_tok = _register("Bob", "bob@example.com", "Password123!").json()["token"]

    v = client.post(
        "/api/v1/vault",
        headers={"Authorization": f"Bearer {a_tok}"},
        json={"title": "HDFC", "category": "Banking", "pairId": "legal", "importance": "critical"},
    )
    assert v.status_code == 201
    vault_id = v.json()["id"]

    del_res = client.delete(f"/api/v1/vault/{vault_id}", headers={"Authorization": f"Bearer {b_tok}"})
    assert del_res.status_code == 404

    tx_res = client.post(
        "/api/v1/transactions",
        headers={"Authorization": f"Bearer {b_tok}"},
        json={
            "title": "Spoof",
            "type": "expense",
            "amount": "100.50",
            "category": "Test",
            "pairId": "casual",
            "date": "2026-12-29",
            "vaultId": vault_id,
        },
    )
    assert tx_res.status_code == 404

def test_strict_validation_rejects_bad_enums_and_negative_money():
    tok = _register().json()["token"]
    bad_tx = client.post(
        "/api/v1/transactions",
        headers={"Authorization": f"Bearer {tok}"},
        json={
            "title": "Invalid",
            "type": "hack",
            "amount": "-50",
            "category": "Test",
            "pairId": "invalid_pair",
            "date": "2026-12-29",
        },
    )
    assert bad_tx.status_code == 422
