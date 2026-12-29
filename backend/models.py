from datetime import datetime, timezone
from sqlalchemy import Column, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship
from database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(120), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    pairs = relationship("IdentityPair", back_populates="user", cascade="all, delete-orphan")
    vault_items = relationship("VaultItem", back_populates="user", cascade="all, delete-orphan")
    transactions = relationship("Transaction", back_populates="user", cascade="all, delete-orphan")
    goals = relationship("Goal", back_populates="user", cascade="all, delete-orphan")

class IdentityPair(Base):
    __tablename__ = "identity_pairs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    pair_key = Column(String(20), nullable=False)
    name = Column(String(100), nullable=False)
    short_label = Column(String(40), nullable=False)
    description = Column(String(255), default="")
    email = Column(String(255), default="")
    phone = Column(String(40), default="")

    user = relationship("User", back_populates="pairs")

class VaultItem(Base):
    __tablename__ = "vault_items"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    pair_id = Column(String(20), nullable=False)
    title = Column(String(160), nullable=False)
    category = Column(String(60), nullable=False)
    importance = Column(String(20), default="normal")
    identifier_hint = Column(String(255), default="")
    renewal_date = Column(String(20), nullable=True)
    linked_monthly_cost = Column(Integer, default=0)
    notes = Column(Text, default="")
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    user = relationship("User", back_populates="vault_items")

class Transaction(Base):
    __tablename__ = "transactions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    pair_id = Column(String(20), nullable=False)
    vault_id = Column(Integer, ForeignKey("vault_items.id", ondelete="SET NULL"), nullable=True)
    title = Column(String(160), nullable=False)
    tx_type = Column(String(20), nullable=False)
    amount = Column(Integer, nullable=False)
    category = Column(String(60), nullable=False)
    tx_date = Column(String(20), nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    user = relationship("User", back_populates="transactions")

class Goal(Base):
    __tablename__ = "goals"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    title = Column(String(160), nullable=False)
    subtitle = Column(String(255), default="")
    target_amount = Column(Integer, nullable=False)
    saved_amount = Column(Integer, default=0)
    deadline = Column(String(40), default="No deadline")
    priority = Column(String(40), default="Priority 1")
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    user = relationship("User", back_populates="goals")
