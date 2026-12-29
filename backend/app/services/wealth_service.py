import os
import secrets
from collections import defaultdict
from decimal import Decimal
from pathlib import Path
from fastapi import HTTPException, UploadFile, status
from sqlalchemy.orm import Session
from app.models import (
    DocumentRecord,
    FinancialAccount,
    Investment,
    Liability,
    Subscription,
    Transaction,
    User,
    VaultItem,
)
from app.schemas.api import DebtSimulateRequest, InvestmentCreateRequest, LiabilityCreateRequest
from app.services.audit_service import record_audit

PRIVATE_DOCS_ROOT = Path(__file__).resolve().parents[2] / "private_docs"
MAX_DOC_BYTES = 5 * 1024 * 1024
ALLOWED_SIGNATURES = {
    "application/pdf": b"%PDF",
    "image/png": b"\x89PNG\r\n\x1a\n",
    "image/jpeg": b"\xff\xd8\xff",
}

def serialize_investment(inv: Investment) -> dict:
    invested = inv.quantity * inv.avg_cost
    current = inv.quantity * inv.current_price
    pl = current - invested
    ret_pct = float((pl / invested) * 100) if invested > 0 else 0.0
    return {
        "id": inv.id,
        "name": inv.name,
        "assetType": inv.asset_type,
        "pairId": inv.pair_id,
        "quantity": float(inv.quantity),
        "avgCost": float(inv.avg_cost),
        "currentPrice": float(inv.current_price),
        "investedValue": round(float(invested), 2),
        "currentValue": round(float(current), 2),
        "unrealizedPL": round(float(pl), 2),
        "returnPct": round(ret_pct, 2),
    }

def serialize_liability(l: Liability) -> dict:
    return {
        "id": l.id,
        "name": l.name,
        "pairId": l.pair_id,
        "principal": float(l.principal),
        "outstandingBalance": float(l.outstanding_balance),
        "interestRate": float(l.interest_rate),
        "emi": float(l.emi),
        "dueDay": l.due_day,
    }

def serialize_document(d: DocumentRecord) -> dict:
    return {
        "id": d.id,
        "title": d.title,
        "category": d.category,
        "pairId": d.pair_id,
        "vaultId": d.vault_id,
        "filename": d.filename,
        "mimeType": d.mime_type,
        "sizeBytes": d.size_bytes,
        "expiryDate": d.expiry_date,
        "createdAt": d.created_at.isoformat(),
    }

def list_investments(db: Session, user: User) -> list[dict]:
    rows = db.query(Investment).filter(Investment.user_id == user.id).order_by(Investment.id.desc()).all()
    return [serialize_investment(i) for i in rows]

def create_investment(db: Session, user: User, payload: InvestmentCreateRequest, ip_address: str = "") -> dict:
    inv = Investment(
        user_id=user.id,
        pair_id=payload.pairId,
        name=payload.name.strip(),
        asset_type=payload.assetType,
        quantity=payload.quantity,
        avg_cost=payload.avgCost,
        current_price=payload.currentPrice,
    )
    db.add(inv)
    db.flush()
    record_audit(db, user.id, "investment.created", "investment", str(inv.id), ip_address)
    db.commit()
    db.refresh(inv)
    return serialize_investment(inv)

def delete_investment(db: Session, user: User, inv_id: int, ip_address: str = "") -> dict:
    inv = db.query(Investment).filter(Investment.id == inv_id, Investment.user_id == user.id).first()
    if not inv:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Investment not found")
    db.delete(inv)
    record_audit(db, user.id, "investment.deleted", "investment", str(inv_id), ip_address)
    db.commit()
    return {"deleted": inv_id}

def list_liabilities(db: Session, user: User) -> list[dict]:
    rows = db.query(Liability).filter(Liability.user_id == user.id).order_by(Liability.id.desc()).all()
    return [serialize_liability(l) for l in rows]

def create_liability(db: Session, user: User, payload: LiabilityCreateRequest, ip_address: str = "") -> dict:
    liab = Liability(
        user_id=user.id,
        pair_id=payload.pairId,
        name=payload.name.strip(),
        principal=payload.principal,
        outstanding_balance=payload.outstandingBalance,
        interest_rate=payload.interestRate,
        emi=payload.emi,
        due_day=payload.dueDay,
    )
    db.add(liab)
    db.flush()
    record_audit(db, user.id, "liability.created", "liability", str(liab.id), ip_address)
    db.commit()
    db.refresh(liab)
    return serialize_liability(liab)

def delete_liability(db: Session, user: User, liab_id: int, ip_address: str = "") -> dict:
    liab = db.query(Liability).filter(Liability.id == liab_id, Liability.user_id == user.id).first()
    if not liab:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Liability not found")
    db.delete(liab)
    record_audit(db, user.id, "liability.deleted", "liability", str(liab_id), ip_address)
    db.commit()
    return {"deleted": liab_id}

def simulate_debt_payoff(db: Session, user: User, payload: DebtSimulateRequest) -> dict:
    rows = (
        db.query(Liability)
        .filter(Liability.user_id == user.id, Liability.outstanding_balance > 0)
        .all()
    )
    if not rows:
        return {
            "strategy": payload.strategy,
            "monthsToDebtFree": 0,
            "totalInterestPaid": 0.0,
            "payoffOrder": [],
            "assumption": "Monthly compounding with fixed extra payment applied to target loan.",
        }

    items = [
        {
            "name": r.name,
            "balance": float(r.outstanding_balance),
            "rate": float(r.interest_rate) / 100.0 / 12.0,
            "emi": max(float(r.emi), float(r.outstanding_balance) * 0.02),
        }
        for r in rows
    ]
    if payload.strategy == "avalanche":
        items.sort(key=lambda x: x["rate"], reverse=True)
    else:
        items.sort(key=lambda x: x["balance"])

    months = 0
    total_interest = 0.0
    payoff_order = []
    extra = float(payload.extraMonthlyPayment)

    while any(it["balance"] > 0.01 for it in items) and months < 600:
        months += 1
        freed_extra = extra
        for it in items:
            if it["balance"] <= 0:
                freed_extra += it["emi"]
                continue
            interest = it["balance"] * it["rate"]
            total_interest += interest
            it["balance"] += interest

        for it in items:
            if it["balance"] <= 0:
                continue
            payment = min(it["balance"], it["emi"])
            it["balance"] -= payment
            if it["balance"] <= 0.01:
                it["balance"] = 0.0
                if it["name"] not in payoff_order:
                    payoff_order.append(it["name"])

        for it in items:
            if it["balance"] > 0 and freed_extra > 0:
                applied = min(it["balance"], freed_extra)
                it["balance"] -= applied
                freed_extra -= applied
                if it["balance"] <= 0.01:
                    it["balance"] = 0.0
                    if it["name"] not in payoff_order:
                        payoff_order.append(it["name"])

    return {
        "strategy": payload.strategy,
        "monthsToDebtFree": months,
        "totalInterestPaid": round(total_interest, 2),
        "payoffOrder": payoff_order,
        "assumption": "Estimated using monthly compounding and fixed extra monthly payment.",
    }

def list_documents(db: Session, user: User) -> list[dict]:
    rows = db.query(DocumentRecord).filter(DocumentRecord.user_id == user.id).order_by(DocumentRecord.id.desc()).all()
    return [serialize_document(d) for d in rows]

async def upload_document(
    db: Session,
    user: User,
    file: UploadFile,
    title: str,
    category: str,
    pair_id: str,
    expiry_date: str | None,
    ip_address: str = "",
) -> dict:
    raw = await file.read()
    if not raw:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Empty file")
    if len(raw) > MAX_DOC_BYTES:
        raise HTTPException(status_code=status.HTTP_413_CONTENT_TOO_LARGE, detail="File exceeds 5MB limit")

    detected_mime = None
    for mime, sig in ALLOWED_SIGNATURES.items():
        if raw.startswith(sig):
            detected_mime = mime
            break
    if not detected_mime:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unsupported file signature. Allowed: PDF, PNG, JPEG.",
        )

    user_dir = PRIVATE_DOCS_ROOT / str(user.id)
    user_dir.mkdir(parents=True, exist_ok=True)
    ext = ".pdf" if detected_mime == "application/pdf" else ".png" if detected_mime == "image/png" else ".jpg"
    storage_key = f"{user.id}/{secrets.token_hex(16)}{ext}"
    dest_path = PRIVATE_DOCS_ROOT / storage_key
    dest_path.write_bytes(raw)

    doc = DocumentRecord(
        user_id=user.id,
        pair_id=pair_id if pair_id in ("legal", "casual") else "legal",
        title=title.strip() or (file.filename or "Document"),
        category=category,
        filename=os.path.basename(file.filename or f"document{ext}"),
        mime_type=detected_mime,
        size_bytes=len(raw),
        storage_key=storage_key,
        expiry_date=expiry_date or None,
    )
    db.add(doc)
    db.flush()
    record_audit(db, user.id, "document.uploaded", "document", str(doc.id), ip_address)
    db.commit()
    db.refresh(doc)
    return serialize_document(doc)

def get_document_path(db: Session, user: User, doc_id: int) -> tuple[DocumentRecord, Path]:
    doc = db.query(DocumentRecord).filter(DocumentRecord.id == doc_id, DocumentRecord.user_id == user.id).first()
    if not doc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document not found")
    path = (PRIVATE_DOCS_ROOT / doc.storage_key).resolve()
    if not str(path).startswith(str(PRIVATE_DOCS_ROOT.resolve())) or not path.exists():
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document file missing")
    return doc, path

def delete_document(db: Session, user: User, doc_id: int, ip_address: str = "") -> dict:
    doc = db.query(DocumentRecord).filter(DocumentRecord.id == doc_id, DocumentRecord.user_id == user.id).first()
    if not doc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document not found")
    path = PRIVATE_DOCS_ROOT / doc.storage_key
    if path.exists():
        path.unlink()
    db.delete(doc)
    record_audit(db, user.id, "document.deleted", "document", str(doc_id), ip_address)
    db.commit()
    return {"deleted": doc_id}

def get_intelligence_overview(db: Session, user: User) -> dict:
    accounts = db.query(FinancialAccount).filter(FinancialAccount.user_id == user.id, FinancialAccount.status == "active").all()
    txs = db.query(Transaction).filter(Transaction.user_id == user.id).all()
    liabilities = db.query(Liability).filter(Liability.user_id == user.id).all()
    investments = db.query(Investment).filter(Investment.user_id == user.id).all()
    vault_count = db.query(VaultItem).filter(VaultItem.user_id == user.id).count()

    income = sum((t.amount for t in txs if t.tx_type == "income"), Decimal("0.00"))
    expense = sum((t.amount for t in txs if t.tx_type == "expense"), Decimal("0.00"))
    savings = sum((t.amount for t in txs if t.tx_type == "savings"), Decimal("0.00"))
    cash_assets = sum((a.current_balance for a in accounts if a.account_type not in ("loan", "credit_card")), Decimal("0.00"))
    inv_value = sum((i.quantity * i.current_price for i in investments), Decimal("0.00"))
    total_debt = sum((l.outstanding_balance for l in liabilities), Decimal("0.00"))

    savings_rate = float((income - expense) / income * 100) if income > 0 else 0.0
    savings_score = min(35, max(0, int(savings_rate * 0.7)))
    debt_score = 30 if total_debt == 0 else max(0, 30 - int(float(total_debt) / max(float(income), 1.0) * 10))
    completeness_score = min(35, (10 if accounts else 0) + (10 if vault_count > 0 else 0) + (15 if txs else 0))
    health_score = min(100, savings_score + debt_score + completeness_score)

    cat_amounts = defaultdict(list)
    seen_tx = set()
    anomalies = []
    for t in txs:
        if t.tx_type == "expense":
            cat_amounts[t.category].append(float(t.amount))
            dup_key = (t.tx_date, float(t.amount), t.title.lower())
            if dup_key in seen_tx:
                anomalies.append({"id": f"dup-{t.id}", "type": "duplicate", "title": f"Possible duplicate: {t.title}", "detail": f"{t.tx_date} · ₹{t.amount}"})
            seen_tx.add(dup_key)

    for t in txs:
        if t.tx_type == "expense" and len(cat_amounts[t.category]) >= 3:
            avg = sum(cat_amounts[t.category]) / len(cat_amounts[t.category])
            if float(t.amount) > avg * 2:
                anomalies.append({"id": f"spike-{t.id}", "type": "spike", "title": f"Unusual spend in {t.category}: {t.title}", "detail": f"₹{t.amount} vs avg ₹{round(avg, 0)}"})

    monthly_net = float(income - expense)
    return {
        "healthScore": health_score,
        "components": {
            "savingsScore": savings_score,
            "debtScore": debt_score,
            "completenessScore": completeness_score,
        },
        "disclaimer": "Informational indicator only — not an official credit score or regulated financial advice.",
        "forecast": {
            "projected3MonthsNet": round(monthly_net * 3, 2),
            "projected6MonthsNet": round(monthly_net * 6, 2),
            "netWorthEstimate": round(float(cash_assets + inv_value - total_debt), 2),
            "label": "Estimate based on recorded income and expenses.",
        },
        "anomalies": anomalies[:10],
        "portfolioValue": round(float(inv_value), 2),
        "totalLiability": round(float(total_debt), 2),
        "totalSaved": round(float(savings), 2),
    }

def answer_financial_question(db: Session, user: User, question: str) -> dict:
    q = question.lower()
    overview = get_intelligence_overview(db, user)
    txs = db.query(Transaction).filter(Transaction.user_id == user.id).all()
    subs = db.query(Subscription).filter(Subscription.user_id == user.id, Subscription.status == "active").all()

    total_spent = sum((float(t.amount) for t in txs if t.tx_type == "expense"), 0.0)
    total_income = sum((float(t.amount) for t in txs if t.tx_type == "income"), 0.0)
    annual_subs = sum(
        (float(s.amount) * (1 if s.frequency == "yearly" else 52 if s.frequency == "weekly" else 12) for s in subs),
        0.0,
    )

    if "net worth" in q:
        answer = f"Your estimated net worth (accounts + investments - liabilities) is ₹{overview['forecast']['netWorthEstimate']:,.0f}."
    elif "subscription" in q:
        answer = f"Your {len(subs)} active subscriptions cost approximately ₹{annual_subs:,.0f} annually."
    elif "spend" in q or "expense" in q:
        answer = f"Your recorded expenses total ₹{total_spent:,.0f} against ₹{total_income:,.0f} in income."
    elif "save" in q or "saving" in q:
        answer = f"You have recorded ₹{overview['totalSaved']:,.0f} in savings allocations, with a 6-month net projection of ₹{overview['forecast']['projected6MonthsNet']:,.0f} (estimate)."
    else:
        answer = (
            f"Summary: Income ₹{total_income:,.0f}, Expenses ₹{total_spent:,.0f}, "
            f"Portfolio ₹{overview['portfolioValue']:,.0f}, Liabilities ₹{overview['totalLiability']:,.0f}, "
            f"Health Score {overview['healthScore']}/100."
        )
    return {"question": question, "answer": answer}
