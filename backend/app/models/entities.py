from datetime import datetime, timezone
from decimal import Decimal
from sqlalchemy import Boolean, Column, DateTime, ForeignKey, Integer, Numeric, String, Text
from sqlalchemy.orm import relationship
from app.database import Base

def utcnow():
    return datetime.now(timezone.utc)

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(120), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    email_verified = Column(Boolean, default=False, nullable=False)
    mfa_enabled = Column(Boolean, default=False, server_default="0", nullable=False)
    mfa_secret = Column(String(64), nullable=True)
    recovery_codes_json = Column(Text, default="[]", server_default="[]", nullable=False)
    onboarding_completed = Column(Boolean, default=False, server_default="0", nullable=False)
    currency = Column(String(10), default="INR", server_default="INR", nullable=False)
    timezone = Column(String(64), default="Asia/Kolkata", server_default="Asia/Kolkata", nullable=False)
    created_at = Column(DateTime, default=utcnow, nullable=False)
    updated_at = Column(DateTime, default=utcnow, onupdate=utcnow, nullable=False)

    sessions = relationship("Session", back_populates="user", cascade="all, delete-orphan")
    reset_tokens = relationship("PasswordResetToken", back_populates="user", cascade="all, delete-orphan")
    audit_logs = relationship("AuditLog", back_populates="user", cascade="all, delete-orphan")
    pairs = relationship("IdentityPair", back_populates="user", cascade="all, delete-orphan")
    accounts = relationship("FinancialAccount", back_populates="user", cascade="all, delete-orphan")
    vault_items = relationship("VaultItem", back_populates="user", cascade="all, delete-orphan")
    transactions = relationship("Transaction", back_populates="user", cascade="all, delete-orphan")
    goals = relationship("Goal", back_populates="user", cascade="all, delete-orphan")
    budgets = relationship("Budget", back_populates="user", cascade="all, delete-orphan")
    subscriptions = relationship("Subscription", back_populates="user", cascade="all, delete-orphan")
    investments = relationship("Investment", back_populates="user", cascade="all, delete-orphan")
    liabilities = relationship("Liability", back_populates="user", cascade="all, delete-orphan")
    documents = relationship("DocumentRecord", back_populates="user", cascade="all, delete-orphan")

class Session(Base):
    __tablename__ = "sessions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False)
    token_hash = Column(String(64), unique=True, index=True, nullable=False)
    user_agent = Column(String(255), default="")
    ip_address = Column(String(64), default="")
    expires_at = Column(DateTime, nullable=False)
    revoked_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=utcnow, nullable=False)

    user = relationship("User", back_populates="sessions")

class PasswordResetToken(Base):
    __tablename__ = "password_reset_tokens"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False)
    token_hash = Column(String(64), unique=True, index=True, nullable=False)
    expires_at = Column(DateTime, nullable=False)
    used_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=utcnow, nullable=False)

    user = relationship("User", back_populates="reset_tokens")

class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False)
    action = Column(String(80), nullable=False)
    resource_type = Column(String(60), default="")
    resource_id = Column(String(60), default="")
    ip_address = Column(String(64), default="")
    created_at = Column(DateTime, default=utcnow, nullable=False)

    user = relationship("User", back_populates="audit_logs")

class IdentityPair(Base):
    __tablename__ = "identity_pairs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False)
    pair_key = Column(String(20), nullable=False)
    name = Column(String(100), nullable=False)
    short_label = Column(String(40), nullable=False)
    description = Column(String(255), default="")
    email = Column(String(255), default="")
    phone = Column(String(40), default="")

    user = relationship("User", back_populates="pairs")

class FinancialAccount(Base):
    __tablename__ = "financial_accounts"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False)
    pair_id = Column(String(20), default="legal", nullable=False)
    name = Column(String(120), nullable=False)
    account_type = Column(String(30), nullable=False)
    institution = Column(String(120), default="")
    currency = Column(String(10), default="INR", nullable=False)
    opening_balance = Column(Numeric(14, 2), default=Decimal("0.00"), nullable=False)
    current_balance = Column(Numeric(14, 2), default=Decimal("0.00"), nullable=False)
    status = Column(String(20), default="active", nullable=False)
    description = Column(String(255), default="")
    created_at = Column(DateTime, default=utcnow, nullable=False)

    user = relationship("User", back_populates="accounts")

class VaultItem(Base):
    __tablename__ = "vault_items"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False)
    pair_id = Column(String(20), nullable=False)
    account_id = Column(Integer, ForeignKey("financial_accounts.id", ondelete="SET NULL"), nullable=True)
    title = Column(String(160), nullable=False)
    website = Column(String(255), default="")
    category = Column(String(60), nullable=False)
    importance = Column(String(20), default="normal")
    identifier_hint = Column(String(255), default="")
    renewal_date = Column(String(20), nullable=True)
    linked_monthly_cost = Column(Numeric(14, 2), default=Decimal("0.00"), nullable=False)
    notes = Column(Text, default="")
    is_archived = Column(Boolean, default=False, server_default="0", nullable=False)
    created_at = Column(DateTime, default=utcnow, nullable=False)

    user = relationship("User", back_populates="vault_items")

class Transaction(Base):
    __tablename__ = "transactions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False)
    pair_id = Column(String(20), nullable=False)
    vault_id = Column(Integer, ForeignKey("vault_items.id", ondelete="SET NULL"), nullable=True)
    source_account_id = Column(Integer, ForeignKey("financial_accounts.id", ondelete="SET NULL"), nullable=True)
    destination_account_id = Column(Integer, ForeignKey("financial_accounts.id", ondelete="SET NULL"), nullable=True)
    title = Column(String(160), nullable=False)
    tx_type = Column(String(20), nullable=False)
    amount = Column(Numeric(14, 2), nullable=False)
    category = Column(String(60), nullable=False)
    payment_method = Column(String(40), default="UPI")
    tx_date = Column(String(20), nullable=False)
    notes = Column(Text, default="")
    idempotency_key = Column(String(80), nullable=True, index=True)
    created_at = Column(DateTime, default=utcnow, nullable=False)

    user = relationship("User", back_populates="transactions")

class Goal(Base):
    __tablename__ = "goals"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False)
    title = Column(String(160), nullable=False)
    subtitle = Column(String(255), default="")
    target_amount = Column(Numeric(14, 2), nullable=False)
    saved_amount = Column(Numeric(14, 2), default=Decimal("0.00"), nullable=False)
    deadline = Column(String(40), default="No deadline")
    priority = Column(String(40), default="Priority 1")
    status = Column(String(20), default="active", server_default="active", nullable=False)
    created_at = Column(DateTime, default=utcnow, nullable=False)

    user = relationship("User", back_populates="goals")

class Budget(Base):
    __tablename__ = "budgets"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False)
    pair_id = Column(String(20), default="all", nullable=False)
    category = Column(String(60), nullable=False)
    period = Column(String(20), default="monthly", nullable=False)
    limit_amount = Column(Numeric(14, 2), nullable=False)
    alert_threshold_pct = Column(Integer, default=80, nullable=False)
    created_at = Column(DateTime, default=utcnow, nullable=False)

    user = relationship("User", back_populates="budgets")

class Subscription(Base):
    __tablename__ = "subscriptions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False)
    pair_id = Column(String(20), default="casual", nullable=False)
    account_id = Column(Integer, ForeignKey("financial_accounts.id", ondelete="SET NULL"), nullable=True)
    vault_id = Column(Integer, ForeignKey("vault_items.id", ondelete="SET NULL"), nullable=True)
    name = Column(String(120), nullable=False)
    amount = Column(Numeric(14, 2), nullable=False)
    frequency = Column(String(20), default="monthly", nullable=False)
    category = Column(String(60), default="Subscription", nullable=False)
    next_renewal_date = Column(String(20), nullable=False)
    trial_end_date = Column(String(20), nullable=True)
    status = Column(String(20), default="active", nullable=False)
    created_at = Column(DateTime, default=utcnow, nullable=False)

    user = relationship("User", back_populates="subscriptions")

class Investment(Base):
    __tablename__ = "investments"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False)
    pair_id = Column(String(20), default="legal", nullable=False)
    name = Column(String(120), nullable=False)
    asset_type = Column(String(30), default="mutual_fund", nullable=False)
    quantity = Column(Numeric(14, 4), nullable=False)
    avg_cost = Column(Numeric(14, 2), nullable=False)
    current_price = Column(Numeric(14, 2), nullable=False)
    created_at = Column(DateTime, default=utcnow, nullable=False)

    user = relationship("User", back_populates="investments")

class Liability(Base):
    __tablename__ = "liabilities"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False)
    pair_id = Column(String(20), default="legal", nullable=False)
    name = Column(String(120), nullable=False)
    principal = Column(Numeric(14, 2), nullable=False)
    outstanding_balance = Column(Numeric(14, 2), nullable=False)
    interest_rate = Column(Numeric(5, 2), default=Decimal("0.00"), nullable=False)
    emi = Column(Numeric(14, 2), default=Decimal("0.00"), nullable=False)
    due_day = Column(Integer, default=5, nullable=False)
    created_at = Column(DateTime, default=utcnow, nullable=False)

    user = relationship("User", back_populates="liabilities")

class DocumentRecord(Base):
    __tablename__ = "documents"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False)
    pair_id = Column(String(20), default="legal", nullable=False)
    vault_id = Column(Integer, ForeignKey("vault_items.id", ondelete="SET NULL"), nullable=True)
    title = Column(String(160), nullable=False)
    category = Column(String(40), default="Identity", nullable=False)
    filename = Column(String(255), nullable=False)
    mime_type = Column(String(80), nullable=False)
    size_bytes = Column(Integer, nullable=False)
    storage_key = Column(String(255), unique=True, nullable=False)
    expiry_date = Column(String(20), nullable=True)
    created_at = Column(DateTime, default=utcnow, nullable=False)

    user = relationship("User", back_populates="documents")
