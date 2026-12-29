from datetime import date
from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from auth import create_access_token, get_current_user, hash_password, verify_password
from database import Base, engine, get_db
from models import Goal, IdentityPair, Transaction, User, VaultItem
from schemas import (
    GoalContributeRequest,
    GoalCreateRequest,
    LoginRequest,
    PairsUpdateRequest,
    RegisterRequest,
    TransactionCreateRequest,
    VaultCreateRequest,
)

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Nivora API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:5174"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def serialize_pair(p: IdentityPair):
    return {
        "id": p.pair_key,
        "name": p.name,
        "shortLabel": p.short_label,
        "description": p.description,
        "email": p.email,
        "phone": p.phone,
        "tone": p.pair_key,
    }

def serialize_vault(v: VaultItem):
    return {
        "id": v.id,
        "title": v.title,
        "category": v.category,
        "pairId": v.pair_id,
        "importance": v.importance,
        "identifierHint": v.identifier_hint,
        "renewalDate": v.renewal_date,
        "linkedMonthlyCost": v.linked_monthly_cost,
        "notes": v.notes,
    }

def serialize_tx(t: Transaction):
    return {
        "id": t.id,
        "title": t.title,
        "type": t.tx_type,
        "amount": t.amount,
        "category": t.category,
        "pairId": t.pair_id,
        "date": t.tx_date,
        "vaultId": t.vault_id,
    }

def serialize_goal(g: Goal):
    return {
        "id": g.id,
        "title": g.title,
        "subtitle": g.subtitle,
        "targetAmount": g.target_amount,
        "savedAmount": g.saved_amount,
        "deadline": g.deadline,
        "priority": g.priority,
    }

@app.get("/api/health")
def health():
    return {"status": "ok"}

@app.post("/api/auth/register", status_code=status.HTTP_201_CREATED)
def register(payload: RegisterRequest, db: Session = Depends(get_db)):
    email = payload.email.lower().strip()
    if db.query(User).filter(User.email == email).first():
        raise HTTPException(status_code=400, detail="Email is already registered")

    user = User(name=payload.name.strip(), email=email, password_hash=hash_password(payload.password))
    db.add(user)
    db.flush()

    default_pairs = [
        IdentityPair(
            user_id=user.id,
            pair_key="legal",
            name="Legal & Formal",
            short_label="Legal Pair",
            description="Banking, Govt IDs, Property deeds, Tax & Official filings",
        ),
        IdentityPair(
            user_id=user.id,
            pair_key="casual",
            name="Casual & Personal",
            short_label="Casual Pair",
            description="Social media, GitHub, LinkedIn, Games, Promos & Subscriptions",
        ),
    ]
    db.add_all(default_pairs)
    db.commit()
    db.refresh(user)

    return {
        "token": create_access_token(user.id),
        "user": {"id": user.id, "name": user.name, "email": user.email},
    }

@app.post("/api/auth/login")
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    email = payload.email.lower().strip()
    user = db.query(User).filter(User.email == email).first()
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    return {
        "token": create_access_token(user.id),
        "user": {"id": user.id, "name": user.name, "email": user.email},
    }

@app.get("/api/auth/me")
def me(current_user: User = Depends(get_current_user)):
    return {"id": current_user.id, "name": current_user.name, "email": current_user.email}

@app.get("/api/workspace")
def get_workspace(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    pairs = db.query(IdentityPair).filter(IdentityPair.user_id == current_user.id).all()
    vault_items = (
        db.query(VaultItem)
        .filter(VaultItem.user_id == current_user.id)
        .order_by(VaultItem.id.desc())
        .all()
    )
    transactions = (
        db.query(Transaction)
        .filter(Transaction.user_id == current_user.id)
        .order_by(Transaction.id.desc())
        .all()
    )
    goals = (
        db.query(Goal)
        .filter(Goal.user_id == current_user.id)
        .order_by(Goal.id.asc())
        .all()
    )
    return {
        "user": {"id": current_user.id, "name": current_user.name, "email": current_user.email},
        "pairs": [serialize_pair(p) for p in pairs],
        "vaultItems": [serialize_vault(v) for v in vault_items],
        "transactions": [serialize_tx(t) for t in transactions],
        "goals": [serialize_goal(g) for g in goals],
    }

@app.put("/api/pairs")
def update_pairs(
    payload: PairsUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    pairs = db.query(IdentityPair).filter(IdentityPair.user_id == current_user.id).all()
    pair_map = {p.pair_key: p for p in pairs}
    for item in payload.pairs:
        if item.id in pair_map:
            pair_map[item.id].email = item.email.strip()
            pair_map[item.id].phone = item.phone.strip()
    db.commit()
    return [serialize_pair(p) for p in pairs]

@app.post("/api/vault", status_code=status.HTTP_201_CREATED)
def create_vault_item(
    payload: VaultCreateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    item = VaultItem(
        user_id=current_user.id,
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
    db.commit()
    db.refresh(item)
    return serialize_vault(item)

@app.delete("/api/vault/{item_id}")
def delete_vault_item(
    item_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    item = db.query(VaultItem).filter(VaultItem.id == item_id, VaultItem.user_id == current_user.id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Vault item not found")
    db.delete(item)
    db.commit()
    return {"deleted": item_id}

@app.post("/api/transactions", status_code=status.HTTP_201_CREATED)
def create_transaction(
    payload: TransactionCreateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    tx = Transaction(
        user_id=current_user.id,
        pair_id=payload.pairId,
        vault_id=payload.vaultId,
        title=payload.title.strip(),
        tx_type=payload.type,
        amount=payload.amount,
        category=payload.category,
        tx_date=payload.date,
    )
    db.add(tx)
    db.commit()
    db.refresh(tx)
    return serialize_tx(tx)

@app.delete("/api/transactions/{tx_id}")
def delete_transaction(
    tx_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    tx = db.query(Transaction).filter(Transaction.id == tx_id, Transaction.user_id == current_user.id).first()
    if not tx:
        raise HTTPException(status_code=404, detail="Transaction not found")
    db.delete(tx)
    db.commit()
    return {"deleted": tx_id}

@app.post("/api/goals", status_code=status.HTTP_201_CREATED)
def create_goal(
    payload: GoalCreateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    goal = Goal(
        user_id=current_user.id,
        title=payload.title.strip(),
        subtitle=payload.subtitle.strip(),
        target_amount=payload.targetAmount,
        deadline=payload.deadline,
        priority=payload.priority,
    )
    db.add(goal)
    db.commit()
    db.refresh(goal)
    return serialize_goal(goal)

@app.post("/api/goals/{goal_id}/contribute")
def contribute_goal(
    goal_id: int,
    payload: GoalContributeRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    goal = db.query(Goal).filter(Goal.id == goal_id, Goal.user_id == current_user.id).first()
    if not goal:
        raise HTTPException(status_code=404, detail="Goal not found")
    goal.saved_amount = min(goal.target_amount, goal.saved_amount + payload.amount)
    tx = Transaction(
        user_id=current_user.id,
        pair_id="legal",
        title=f"Goal Contribution: {goal.title}",
        tx_type="savings",
        amount=payload.amount,
        category="Goal Transfer",
        tx_date=date.today().isoformat(),
    )
    db.add(tx)
    db.commit()
    db.refresh(goal)
    db.refresh(tx)
    return {"goal": serialize_goal(goal), "transaction": serialize_tx(tx)}
