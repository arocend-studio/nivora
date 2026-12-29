from collections import defaultdict
from datetime import date, datetime, timedelta
from decimal import Decimal
from fastapi import HTTPException, status
from sqlalchemy.orm import Session
from app.models import Budget, FinancialAccount, Goal, Subscription, Transaction, User, VaultItem
from app.schemas.api import (
    BudgetCreateRequest,
    BudgetUpdateRequest,
    SubscriptionCreateRequest,
    SubscriptionUpdateRequest,
)
from app.services.audit_service import record_audit

def _compute_budget_spent(db: Session, user_id: int, category: str, pair_id: str) -> Decimal:
    q = db.query(Transaction).filter(Transaction.user_id == user_id, Transaction.category == category)
    if pair_id in ("legal", "casual"):
        q = q.filter(Transaction.pair_id == pair_id)
    spent = Decimal("0.00")
    for t in q.all():
        if t.tx_type == "expense":
            spent += t.amount
        elif t.tx_type == "refund":
            spent = max(Decimal("0.00"), spent - t.amount)
    return spent

def serialize_budget(db: Session, b: Budget) -> dict:
    spent = _compute_budget_spent(db, b.user_id, b.category, b.pair_id)
    pct = int((spent / b.limit_amount) * 100) if b.limit_amount > 0 else 0
    if pct >= 100:
        alert = "100%+"
    elif pct >= 90:
        alert = "90%"
    elif pct >= 75:
        alert = "75%"
    elif pct >= 50:
        alert = "50%"
    else:
        alert = "ok"
    return {
        "id": b.id,
        "category": b.category,
        "period": b.period,
        "pairId": b.pair_id,
        "limitAmount": float(b.limit_amount),
        "spentAmount": float(spent),
        "remainingAmount": float(max(Decimal("0.00"), b.limit_amount - spent)),
        "pctUsed": pct,
        "alertThresholdPct": b.alert_threshold_pct,
        "alertLevel": alert,
        "thresholdBreached": pct >= b.alert_threshold_pct,
    }

def serialize_subscription(s: Subscription) -> dict:
    if s.frequency == "yearly":
        monthly_eq = s.amount / Decimal("12")
        annual_eq = s.amount
    elif s.frequency == "weekly":
        monthly_eq = s.amount * Decimal("4.33")
        annual_eq = s.amount * Decimal("52")
    else:
        monthly_eq = s.amount
        annual_eq = s.amount * Decimal("12")
    return {
        "id": s.id,
        "name": s.name,
        "amount": float(s.amount),
        "frequency": s.frequency,
        "category": s.category,
        "pairId": s.pair_id,
        "accountId": s.account_id,
        "vaultId": s.vault_id,
        "nextRenewalDate": s.next_renewal_date,
        "trialEndDate": s.trial_end_date,
        "status": s.status,
        "monthlyEquivalent": round(float(monthly_eq), 2),
        "annualEquivalent": round(float(annual_eq), 2),
    }

def list_budgets(db: Session, user: User) -> list[dict]:
    rows = db.query(Budget).filter(Budget.user_id == user.id).order_by(Budget.id.desc()).all()
    return [serialize_budget(db, b) for b in rows]

def create_budget(db: Session, user: User, payload: BudgetCreateRequest, ip_address: str = "") -> dict:
    b = Budget(
        user_id=user.id,
        category=payload.category.strip(),
        period=payload.period,
        pair_id=payload.pairId,
        limit_amount=payload.limitAmount,
        alert_threshold_pct=payload.alertThresholdPct,
    )
    db.add(b)
    db.flush()
    record_audit(db, user.id, "budget.created", "budget", str(b.id), ip_address)
    db.commit()
    db.refresh(b)
    return serialize_budget(db, b)

def update_budget(
    db: Session, user: User, budget_id: int, payload: BudgetUpdateRequest, ip_address: str = ""
) -> dict:
    b = db.query(Budget).filter(Budget.id == budget_id, Budget.user_id == user.id).first()
    if not b:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Budget not found")
    if payload.limitAmount is not None:
        b.limit_amount = payload.limitAmount
    if payload.alertThresholdPct is not None:
        b.alert_threshold_pct = payload.alertThresholdPct
    record_audit(db, user.id, "budget.updated", "budget", str(budget_id), ip_address)
    db.commit()
    db.refresh(b)
    return serialize_budget(db, b)

def delete_budget(db: Session, user: User, budget_id: int, ip_address: str = "") -> dict:
    b = db.query(Budget).filter(Budget.id == budget_id, Budget.user_id == user.id).first()
    if not b:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Budget not found")
    db.delete(b)
    record_audit(db, user.id, "budget.deleted", "budget", str(budget_id), ip_address)
    db.commit()
    return {"deleted": budget_id}

def list_subscriptions(db: Session, user: User) -> list[dict]:
    rows = db.query(Subscription).filter(Subscription.user_id == user.id).order_by(Subscription.id.desc()).all()
    return [serialize_subscription(s) for s in rows]

def create_subscription(
    db: Session, user: User, payload: SubscriptionCreateRequest, ip_address: str = ""
) -> dict:
    if payload.accountId is not None:
        acc = (
            db.query(FinancialAccount)
            .filter(FinancialAccount.id == payload.accountId, FinancialAccount.user_id == user.id)
            .first()
        )
        if not acc:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Account not found")
    if payload.vaultId is not None:
        v = (
            db.query(VaultItem)
            .filter(VaultItem.id == payload.vaultId, VaultItem.user_id == user.id)
            .first()
        )
        if not v:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Vault item not found")

    sub = Subscription(
        user_id=user.id,
        name=payload.name.strip(),
        amount=payload.amount,
        frequency=payload.frequency,
        category=payload.category.strip(),
        pair_id=payload.pairId,
        next_renewal_date=payload.nextRenewalDate,
        trial_end_date=payload.trialEndDate,
        account_id=payload.accountId,
        vault_id=payload.vaultId,
    )
    db.add(sub)
    db.flush()
    record_audit(db, user.id, "subscription.created", "subscription", str(sub.id), ip_address)
    db.commit()
    db.refresh(sub)
    return serialize_subscription(sub)

def update_subscription(
    db: Session, user: User, sub_id: int, payload: SubscriptionUpdateRequest, ip_address: str = ""
) -> dict:
    sub = db.query(Subscription).filter(Subscription.id == sub_id, Subscription.user_id == user.id).first()
    if not sub:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Subscription not found")
    for field, attr in [
        ("name", "name"),
        ("amount", "amount"),
        ("frequency", "frequency"),
        ("nextRenewalDate", "next_renewal_date"),
        ("status", "status"),
    ]:
        val = getattr(payload, field)
        if val is not None:
            setattr(sub, attr, val.strip() if isinstance(val, str) else val)
    record_audit(db, user.id, "subscription.updated", "subscription", str(sub_id), ip_address)
    db.commit()
    db.refresh(sub)
    return serialize_subscription(sub)

def delete_subscription(db: Session, user: User, sub_id: int, ip_address: str = "") -> dict:
    sub = db.query(Subscription).filter(Subscription.id == sub_id, Subscription.user_id == user.id).first()
    if not sub:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Subscription not found")
    db.delete(sub)
    record_audit(db, user.id, "subscription.deleted", "subscription", str(sub_id), ip_address)
    db.commit()
    return {"deleted": sub_id}

def _advance_date(date_str: str, frequency: str) -> str:
    try:
        d = datetime.strptime(date_str[:10], "%Y-%m-%d").date()
    except ValueError:
        d = date.today()
    days = 365 if frequency == "yearly" else 7 if frequency == "weekly" else 30
    return (d + timedelta(days=days)).isoformat()

def record_subscription_payment(db: Session, user: User, sub_id: int, ip_address: str = "") -> dict:
    sub = db.query(Subscription).filter(Subscription.id == sub_id, Subscription.user_id == user.id).first()
    if not sub:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Subscription not found")

    if sub.account_id is not None:
        acc = (
            db.query(FinancialAccount)
            .filter(FinancialAccount.id == sub.account_id, FinancialAccount.user_id == user.id)
            .first()
        )
        if acc:
            acc.current_balance = acc.current_balance - sub.amount

    tx = Transaction(
        user_id=user.id,
        pair_id=sub.pair_id,
        vault_id=sub.vault_id,
        source_account_id=sub.account_id,
        title=f"Renewal: {sub.name}",
        tx_type="expense",
        amount=sub.amount,
        category=sub.category,
        tx_date=date.today().isoformat(),
    )
    db.add(tx)
    sub.next_renewal_date = _advance_date(sub.next_renewal_date, sub.frequency)
    record_audit(db, user.id, "subscription.payment_recorded", "subscription", str(sub.id), ip_address)
    db.commit()
    db.refresh(sub)
    return serialize_subscription(sub)

def get_calendar_events(db: Session, user: User) -> list[dict]:
    events = []
    for s in db.query(Subscription).filter(Subscription.user_id == user.id, Subscription.status == "active").all():
        events.append(
            {
                "id": f"sub-{s.id}",
                "date": s.next_renewal_date,
                "title": s.name,
                "kind": "subscription",
                "pairId": s.pair_id,
                "amount": float(s.amount),
            }
        )
    for v in db.query(VaultItem).filter(VaultItem.user_id == user.id, VaultItem.is_archived.is_(False)).all():
        if v.renewal_date:
            events.append(
                {
                    "id": f"vault-{v.id}",
                    "date": v.renewal_date,
                    "title": f"Renewal: {v.title}",
                    "kind": "vault",
                    "pairId": v.pair_id,
                    "amount": float(v.linked_monthly_cost),
                }
            )
    for g in db.query(Goal).filter(Goal.user_id == user.id, Goal.status == "active").all():
        if g.deadline and g.deadline != "No deadline":
            events.append(
                {
                    "id": f"goal-{g.id}",
                    "date": g.deadline,
                    "title": f"Goal Target: {g.title}",
                    "kind": "goal",
                    "pairId": "legal",
                    "amount": float(g.target_amount),
                }
            )
    events.sort(key=lambda e: e["date"])
    return events

def get_notifications(db: Session, user: User) -> list[dict]:
    alerts = []
    for b_data in list_budgets(db, user):
        if b_data["thresholdBreached"]:
            alerts.append(
                {
                    "id": f"budget-{b_data['id']}",
                    "severity": "high" if b_data["pctUsed"] >= 100 else "medium",
                    "title": f"Budget Alert: {b_data['category']}",
                    "message": f"{b_data['pctUsed']}% used ({b_data['alertLevel']})",
                }
            )
    today = date.today()
    soon = (today + timedelta(days=7)).isoformat()
    for ev in get_calendar_events(db, user):
        if today.isoformat() <= ev["date"] <= soon:
            alerts.append(
                {
                    "id": f"cal-{ev['id']}",
                    "severity": "medium",
                    "title": f"Upcoming: {ev['title']}",
                    "message": f"Due on {ev['date']}",
                }
            )
    return alerts

def get_reports_summary(db: Session, user: User) -> dict:
    txs = db.query(Transaction).filter(Transaction.user_id == user.id).all()
    by_category = defaultdict(Decimal)
    by_pair = {"legal": Decimal("0.00"), "casual": Decimal("0.00")}
    income = Decimal("0.00")
    expense = Decimal("0.00")
    savings = Decimal("0.00")

    for t in txs:
        if t.tx_type == "income":
            income += t.amount
        elif t.tx_type == "expense":
            expense += t.amount
            by_category[t.category] += t.amount
            if t.pair_id in by_pair:
                by_pair[t.pair_id] += t.amount
        elif t.tx_type == "refund":
            expense = max(Decimal("0.00"), expense - t.amount)
            by_category[t.category] = max(Decimal("0.00"), by_category[t.category] - t.amount)
        elif t.tx_type == "savings":
            savings += t.amount

    return {
        "totals": {
            "income": float(income),
            "expenses": float(expense),
            "savings": float(savings),
            "net": float(income - expense),
        },
        "byCategory": [
            {"category": k, "amount": float(v)}
            for k, v in sorted(by_category.items(), key=lambda kv: kv[1], reverse=True)
            if v > 0
        ],
        "byPair": [
            {"pair": "Legal Pair", "amount": float(by_pair["legal"])},
            {"pair": "Casual Pair", "amount": float(by_pair["casual"])},
        ],
    }
