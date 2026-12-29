from datetime import date
from fastapi import HTTPException, status
from sqlalchemy.orm import Session
from app.models import Goal, IdentityPair, Transaction, User, VaultItem
from app.schemas.api import (
    GoalContributeRequest,
    GoalCreateRequest,
    PairsUpdateRequest,
    TransactionCreateRequest,
    VaultCreateRequest,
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

def serialize_vault(v: VaultItem) -> dict:
    return {
        "id": v.id,
        "title": v.title,
        "category": v.category,
        "pairId": v.pair_id,
        "importance": v.importance,
        "identifierHint": v.identifier_hint,
        "renewalDate": v.renewal_date,
        "linkedMonthlyCost": float(v.linked_monthly_cost),
        "notes": v.notes,
    }

def serialize_tx(t: Transaction) -> dict:
    return {
        "id": t.id,
        "title": t.title,
        "type": t.tx_type,
        "amount": float(t.amount),
        "category": t.category,
        "pairId": t.pair_id,
        "date": t.tx_date,
        "vaultId": t.vault_id,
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
    }

def get_workspace_data(db: Session, user: User) -> dict:
    pairs = db.query(IdentityPair).filter(IdentityPair.user_id == user.id).all()
    vault_items = (
        db.query(VaultItem).filter(VaultItem.user_id == user.id).order_by(VaultItem.id.desc()).all()
    )
    transactions = (
        db.query(Transaction).filter(Transaction.user_id == user.id).order_by(Transaction.id.desc()).all()
    )
    goals = db.query(Goal).filter(Goal.user_id == user.id).order_by(Goal.id.asc()).all()
    return {
        "user": {"id": user.id, "name": user.name, "email": user.email},
        "pairs": [serialize_pair(p) for p in pairs],
        "vaultItems": [serialize_vault(v) for v in vault_items],
        "transactions": [serialize_tx(t) for t in transactions],
        "goals": [serialize_goal(g) for g in goals],
    }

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

def create_vault_item(db: Session, user: User, payload: VaultCreateRequest, ip_address: str = "") -> dict:
    item = VaultItem(
        user_id=user.id,
        pair_id=payload.pairId,
        title=payload.title.strip(),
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

def delete_vault_item(db: Session, user: User, item_id: int, ip_address: str = "") -> dict:
    item = db.query(VaultItem).filter(VaultItem.id == item_id, VaultItem.user_id == user.id).first()
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Vault item not found")
    db.delete(item)
    record_audit(db, user.id, "vault.deleted", "vault_item", str(item_id), ip_address)
    db.commit()
    return {"deleted": item_id}

def create_transaction(db: Session, user: User, payload: TransactionCreateRequest, ip_address: str = "") -> dict:
    if payload.vaultId is not None:
        owned_vault = (
            db.query(VaultItem)
            .filter(VaultItem.id == payload.vaultId, VaultItem.user_id == user.id)
            .first()
        )
        if not owned_vault:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Linked vault record not found")

    tx = Transaction(
        user_id=user.id,
        pair_id=payload.pairId,
        vault_id=payload.vaultId,
        title=payload.title.strip(),
        tx_type=payload.type,
        amount=payload.amount,
        category=payload.category,
        tx_date=payload.date,
    )
    db.add(tx)
    db.flush()
    record_audit(db, user.id, "transaction.created", "transaction", str(tx.id), ip_address)
    db.commit()
    db.refresh(tx)
    return serialize_tx(tx)

def delete_transaction(db: Session, user: User, tx_id: int, ip_address: str = "") -> dict:
    tx = db.query(Transaction).filter(Transaction.id == tx_id, Transaction.user_id == user.id).first()
    if not tx:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Transaction not found")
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

    goal.saved_amount = min(goal.target_amount, goal.saved_amount + payload.amount)
    tx = Transaction(
        user_id=user.id,
        pair_id="legal",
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
