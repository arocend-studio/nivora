from collections import defaultdict
from datetime import date
from decimal import Decimal
from fastapi import HTTPException, status
from sqlalchemy.orm import Session
from app.models import FinancialAccount, Goal, IdentityPair, Transaction, User, VaultItem
from app.schemas.api import (
    AccountCreateRequest,
    AccountUpdateRequest,
    GoalContributeRequest,
    GoalCreateRequest,
    GoalUpdateRequest,
    OnboardingCompleteRequest,
    PairsUpdateRequest,
    TransactionCreateRequest,
    TransactionImportRequest,
    VaultCreateRequest,
    VaultUpdateRequest,
)
from app.services.audit_service import record_audit

def serialize_pair(p: IdentityPair) -> dict:
    return {
        "id": p.pair_key,
        "name": p.name,
        "shortLabel": p.short_label,
        "description": p.description,
        "email": p.email,
        "phone": p.phone,
        "tone": p.pair_key,
    }

def serialize_account(a: FinancialAccount) -> dict:
    return {
        "id": a.id,
        "name": a.name,
        "accountType": a.account_type,
        "institution": a.institution,
        "currency": a.currency,
        "openingBalance": float(a.opening_balance),
        "currentBalance": float(a.current_balance),
        "status": a.status,
        "pairId": a.pair_id,
        "description": a.description,
    }

def serialize_vault(v: VaultItem) -> dict:
    return {
        "id": v.id,
        "title": v.title,
        "website": v.website,
        "category": v.category,
        "pairId": v.pair_id,
        "accountId": v.account_id,
        "importance": v.importance,
        "identifierHint": v.identifier_hint,
        "renewalDate": v.renewal_date,
        "linkedMonthlyCost": float(v.linked_monthly_cost),
        "notes": v.notes,
        "isArchived": v.is_archived,
    }

def serialize_tx(t: Transaction) -> dict:
    return {
        "id": t.id,
        "title": t.title,
        "type": t.tx_type,
        "amount": float(t.amount),
        "category": t.category,
        "pairId": t.pair_id,
        "paymentMethod": t.payment_method,
        "date": t.tx_date,
        "vaultId": t.vault_id,
        "sourceAccountId": t.source_account_id,
        "destinationAccountId": t.destination_account_id,
        "notes": t.notes,
    }

def serialize_goal(g: Goal) -> dict:
    return {
        "id": g.id,
        "title": g.title,
        "subtitle": g.subtitle,
        "targetAmount": float(g.target_amount),
        "savedAmount": float(g.saved_amount),
        "deadline": g.deadline,
        "priority": g.priority,
        "status": g.status,
    }

def _get_owned_account(db: Session, user_id: int, account_id: int | None) -> FinancialAccount | None:
    if account_id is None:
        return None
    acc = (
        db.query(FinancialAccount)
        .filter(FinancialAccount.id == account_id, FinancialAccount.user_id == user_id)
        .first()
    )
    if not acc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Financial account not found")
    return acc

def _apply_tx_balance(
    src: FinancialAccount | None,
    dst: FinancialAccount | None,
    tx_type: str,
    amount: Decimal,
    reverse: bool = False,
) -> None:
    sign = Decimal("-1") if reverse else Decimal("1")
    delta = amount * sign
    if tx_type in ("income", "refund"):
        if dst:
            dst.current_balance = dst.current_balance + delta
    elif tx_type == "expense":
        if src:
            src.current_balance = src.current_balance - delta
    elif tx_type in ("savings", "transfer"):
        if src:
            src.current_balance = src.current_balance - delta
        if dst:
            dst.current_balance = dst.current_balance + delta

def get_workspace_data(db: Session, user: User) -> dict:
    pairs = db.query(IdentityPair).filter(IdentityPair.user_id == user.id).all()
    accounts = (
        db.query(FinancialAccount)
        .filter(FinancialAccount.user_id == user.id)
        .order_by(FinancialAccount.id.asc())
        .all()
    )
    vault_items = (
        db.query(VaultItem).filter(VaultItem.user_id == user.id).order_by(VaultItem.id.desc()).all()
    )
    transactions = (
        db.query(Transaction).filter(Transaction.user_id == user.id).order_by(Transaction.id.desc()).all()
    )
    goals = db.query(Goal).filter(Goal.user_id == user.id).order_by(Goal.id.asc()).all()
    return {
        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "mfaEnabled": user.mfa_enabled,
            "onboardingCompleted": user.onboarding_completed,
            "currency": user.currency,
            "timezone": user.timezone,
        },
        "pairs": [serialize_pair(p) for p in pairs],
        "accounts": [serialize_account(a) for a in accounts],
        "vaultItems": [serialize_vault(v) for v in vault_items],
        "transactions": [serialize_tx(t) for t in transactions],
        "goals": [serialize_goal(g) for g in goals],
    }

def get_dashboard_summary(db: Session, user: User, pair_id: str | None = None) -> dict:
    acc_q = db.query(FinancialAccount).filter(
        FinancialAccount.user_id == user.id, FinancialAccount.status == "active"
    )
    tx_q = db.query(Transaction).filter(Transaction.user_id == user.id)
    if pair_id in ("legal", "casual"):
        acc_q = acc_q.filter(FinancialAccount.pair_id == pair_id)
        tx_q = tx_q.filter(Transaction.pair_id == pair_id)

    accounts = acc_q.all()
    transactions = tx_q.all()

    total_assets = Decimal("0.00")
    total_debt = Decimal("0.00")
    for a in accounts:
        if a.account_type in ("loan", "credit_card"):
            total_debt += abs(a.current_balance)
        else:
            total_assets += a.current_balance

    total_income = Decimal("0.00")
    total_expenses = Decimal("0.00")
    total_savings = Decimal("0.00")
    monthly = defaultdict(lambda: {"income": Decimal("0.00"), "expense": Decimal("0.00")})

    for t in transactions:
        ym = t.tx_date[:7] if len(t.tx_date) >= 7 else "Unknown"
        if t.tx_type == "income":
            total_income += t.amount
            monthly[ym]["income"] += t.amount
        elif t.tx_type == "expense":
            total_expenses += t.amount
            monthly[ym]["expense"] += t.amount
        elif t.tx_type == "refund":
            total_expenses = max(Decimal("0.00"), total_expenses - t.amount)
            monthly[ym]["expense"] = max(Decimal("0.00"), monthly[ym]["expense"] - t.amount)
        elif t.tx_type == "savings":
            total_savings += t.amount

    monthly_series = [
        {"month": k, "income": float(v["income"]), "expense": float(v["expense"])}
        for k, v in sorted(monthly.items())[-6:]
    ]

    return {
        "totalAssets": float(total_assets),
        "totalDebt": float(total_debt),
        "netWorth": float(total_assets - total_debt),
        "totalIncome": float(total_income),
        "totalExpenses": float(total_expenses),
        "totalSavings": float(total_savings),
        "netCashflow": float(total_income - total_expenses),
        "monthlySeries": monthly_series,
    }

def complete_onboarding(
    db: Session, user: User, payload: OnboardingCompleteRequest, ip_address: str = ""
) -> dict:
    user.currency = payload.currency
    user.timezone = payload.timezone
    user.onboarding_completed = True

    if payload.pairs:
        pairs = db.query(IdentityPair).filter(IdentityPair.user_id == user.id).all()
        pair_map = {p.pair_key: p for p in pairs}
        for item in payload.pairs:
            if item.id in pair_map:
                pair_map[item.id].email = item.email.strip()
                pair_map[item.id].phone = item.phone.strip()

    if payload.initialAccount:
        acc = FinancialAccount(
            user_id=user.id,
            pair_id=payload.initialAccount.pairId,
            name=payload.initialAccount.name.strip(),
            account_type=payload.initialAccount.accountType,
            institution=payload.initialAccount.institution.strip(),
            currency=payload.initialAccount.currency,
            opening_balance=payload.initialAccount.openingBalance,
            current_balance=payload.initialAccount.openingBalance,
            description=payload.initialAccount.description.strip(),
        )
        db.add(acc)

    record_audit(db, user.id, "onboarding.completed", "user", str(user.id), ip_address)
    db.commit()
    db.refresh(user)
    return get_workspace_data(db, user)

def update_user_pairs(db: Session, user: User, payload: PairsUpdateRequest, ip_address: str = "") -> list[dict]:
    pairs = db.query(IdentityPair).filter(IdentityPair.user_id == user.id).all()
    pair_map = {p.pair_key: p for p in pairs}
    for item in payload.pairs:
        if item.id in pair_map:
            pair_map[item.id].email = item.email.strip()
            pair_map[item.id].phone = item.phone.strip()
    record_audit(db, user.id, "pairs.updated", "identity_pairs", "", ip_address)
    db.commit()
    return [serialize_pair(p) for p in pairs]

def create_account(db: Session, user: User, payload: AccountCreateRequest, ip_address: str = "") -> dict:
    acc = FinancialAccount(
        user_id=user.id,
        pair_id=payload.pairId,
        name=payload.name.strip(),
        account_type=payload.accountType,
        institution=payload.institution.strip(),
        currency=payload.currency,
        opening_balance=payload.openingBalance,
        current_balance=payload.openingBalance,
        description=payload.description.strip(),
    )
    db.add(acc)
    db.flush()
    record_audit(db, user.id, "account.created", "financial_account", str(acc.id), ip_address)
    db.commit()
    db.refresh(acc)
    return serialize_account(acc)

def update_account(
    db: Session, user: User, account_id: int, payload: AccountUpdateRequest, ip_address: str = ""
) -> dict:
    acc = _get_owned_account(db, user.id, account_id)
    if payload.name is not None:
        acc.name = payload.name.strip()
    if payload.institution is not None:
        acc.institution = payload.institution.strip()
    if payload.status is not None:
        acc.status = payload.status
    if payload.pairId is not None:
        acc.pair_id = payload.pairId
    if payload.description is not None:
        acc.description = payload.description.strip()
    record_audit(db, user.id, "account.updated", "financial_account", str(acc.id), ip_address)
    db.commit()
    db.refresh(acc)
    return serialize_account(acc)

def delete_account(db: Session, user: User, account_id: int, ip_address: str = "") -> dict:
    acc = _get_owned_account(db, user.id, account_id)
    db.delete(acc)
    record_audit(db, user.id, "account.deleted", "financial_account", str(account_id), ip_address)
    db.commit()
    return {"deleted": account_id}

def create_vault_item(db: Session, user: User, payload: VaultCreateRequest, ip_address: str = "") -> dict:
    _get_owned_account(db, user.id, payload.accountId)
    item = VaultItem(
        user_id=user.id,
        pair_id=payload.pairId,
        account_id=payload.accountId,
        title=payload.title.strip(),
        website=payload.website.strip(),
        category=payload.category,
        importance=payload.importance,
        identifier_hint=payload.identifierHint.strip(),
        renewal_date=payload.renewalDate,
        linked_monthly_cost=payload.linkedMonthlyCost,
        notes=payload.notes.strip(),
    )
    db.add(item)
    db.flush()
    record_audit(db, user.id, "vault.created", "vault_item", str(item.id), ip_address)
    db.commit()
    db.refresh(item)
    return serialize_vault(item)

def update_vault_item(
    db: Session, user: User, item_id: int, payload: VaultUpdateRequest, ip_address: str = ""
) -> dict:
    item = db.query(VaultItem).filter(VaultItem.id == item_id, VaultItem.user_id == user.id).first()
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Vault item not found")
    for field, attr in [
        ("title", "title"),
        ("website", "website"),
        ("category", "category"),
        ("pairId", "pair_id"),
        ("importance", "importance"),
        ("identifierHint", "identifier_hint"),
        ("renewalDate", "renewal_date"),
        ("linkedMonthlyCost", "linked_monthly_cost"),
        ("notes", "notes"),
        ("isArchived", "is_archived"),
    ]:
        val = getattr(payload, field)
        if val is not None:
            setattr(item, attr, val.strip() if isinstance(val, str) else val)
    record_audit(db, user.id, "vault.updated", "vault_item", str(item_id), ip_address)
    db.commit()
    db.refresh(item)
    return serialize_vault(item)

def delete_vault_item(db: Session, user: User, item_id: int, ip_address: str = "") -> dict:
    item = db.query(VaultItem).filter(VaultItem.id == item_id, VaultItem.user_id == user.id).first()
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Vault item not found")
    db.delete(item)
    record_audit(db, user.id, "vault.deleted", "vault_item", str(item_id), ip_address)
    db.commit()
    return {"deleted": item_id}

def create_transaction(db: Session, user: User, payload: TransactionCreateRequest, ip_address: str = "") -> dict:
    if payload.idempotencyKey:
        existing = (
            db.query(Transaction)
            .filter(Transaction.user_id == user.id, Transaction.idempotency_key == payload.idempotencyKey)
            .first()
        )
        if existing:
            return serialize_tx(existing)

    if payload.vaultId is not None:
        owned_vault = (
            db.query(VaultItem)
            .filter(VaultItem.id == payload.vaultId, VaultItem.user_id == user.id)
            .first()
        )
        if not owned_vault:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Linked vault record not found")

    src = _get_owned_account(db, user.id, payload.sourceAccountId)
    dst = _get_owned_account(db, user.id, payload.destinationAccountId)
    _apply_tx_balance(src, dst, payload.type, payload.amount, reverse=False)

    tx = Transaction(
        user_id=user.id,
        pair_id=payload.pairId,
        vault_id=payload.vaultId,
        source_account_id=payload.sourceAccountId,
        destination_account_id=payload.destinationAccountId,
        title=payload.title.strip(),
        tx_type=payload.type,
        amount=payload.amount,
        category=payload.category,
        payment_method=payload.paymentMethod,
        tx_date=payload.date,
        notes=payload.notes.strip(),
        idempotency_key=payload.idempotencyKey,
    )
    db.add(tx)
    db.flush()
    record_audit(db, user.id, "transaction.created", "transaction", str(tx.id), ip_address)
    db.commit()
    db.refresh(tx)
    return serialize_tx(tx)

def import_transactions(
    db: Session, user: User, payload: TransactionImportRequest, ip_address: str = ""
) -> list[dict]:
    created = []
    for item in payload.transactions:
        created.append(create_transaction(db, user, item, ip_address))
    return created

def delete_transaction(db: Session, user: User, tx_id: int, ip_address: str = "") -> dict:
    tx = db.query(Transaction).filter(Transaction.id == tx_id, Transaction.user_id == user.id).first()
    if not tx:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Transaction not found")
    src = _get_owned_account(db, user.id, tx.source_account_id)
    dst = _get_owned_account(db, user.id, tx.destination_account_id)
    _apply_tx_balance(src, dst, tx.tx_type, tx.amount, reverse=True)
    db.delete(tx)
    record_audit(db, user.id, "transaction.deleted", "transaction", str(tx_id), ip_address)
    db.commit()
    return {"deleted": tx_id}

def create_goal(db: Session, user: User, payload: GoalCreateRequest, ip_address: str = "") -> dict:
    goal = Goal(
        user_id=user.id,
        title=payload.title.strip(),
        subtitle=payload.subtitle.strip(),
        target_amount=payload.targetAmount,
        deadline=payload.deadline,
        priority=payload.priority,
    )
    db.add(goal)
    db.flush()
    record_audit(db, user.id, "goal.created", "goal", str(goal.id), ip_address)
    db.commit()
    db.refresh(goal)
    return serialize_goal(goal)

def update_goal(
    db: Session, user: User, goal_id: int, payload: GoalUpdateRequest, ip_address: str = ""
) -> dict:
    goal = db.query(Goal).filter(Goal.id == goal_id, Goal.user_id == user.id).first()
    if not goal:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Goal not found")
    for field, attr in [
        ("title", "title"),
        ("subtitle", "subtitle"),
        ("targetAmount", "target_amount"),
        ("deadline", "deadline"),
        ("status", "status"),
    ]:
        val = getattr(payload, field)
        if val is not None:
            setattr(goal, attr, val.strip() if isinstance(val, str) else val)
    record_audit(db, user.id, "goal.updated", "goal", str(goal_id), ip_address)
    db.commit()
    db.refresh(goal)
    return serialize_goal(goal)

def delete_goal(db: Session, user: User, goal_id: int, ip_address: str = "") -> dict:
    goal = db.query(Goal).filter(Goal.id == goal_id, Goal.user_id == user.id).first()
    if not goal:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Goal not found")
    db.delete(goal)
    record_audit(db, user.id, "goal.deleted", "goal", str(goal_id), ip_address)
    db.commit()
    return {"deleted": goal_id}

def contribute_to_goal(
    db: Session,
    user: User,
    goal_id: int,
    payload: GoalContributeRequest,
    ip_address: str = "",
) -> dict:
    goal = db.query(Goal).filter(Goal.id == goal_id, Goal.user_id == user.id).first()
    if not goal:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Goal not found")

    src = _get_owned_account(db, user.id, payload.sourceAccountId)
    if src:
        src.current_balance = src.current_balance - payload.amount

    goal.saved_amount = min(goal.target_amount, goal.saved_amount + payload.amount)
    if goal.saved_amount >= goal.target_amount:
        goal.status = "completed"

    tx = Transaction(
        user_id=user.id,
        pair_id="legal",
        source_account_id=payload.sourceAccountId,
        title=f"Goal Contribution: {goal.title}",
        tx_type="savings",
        amount=payload.amount,
        category="Goal Transfer",
        tx_date=date.today().isoformat(),
    )
    db.add(tx)
    db.flush()
    record_audit(db, user.id, "goal.contributed", "goal", str(goal.id), ip_address)
    db.commit()
    db.refresh(goal)
    db.refresh(tx)
    return {"goal": serialize_goal(goal), "transaction": serialize_tx(tx)}
