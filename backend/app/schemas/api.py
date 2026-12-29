from decimal import Decimal
from typing import List, Literal, Optional
from pydantic import BaseModel, EmailStr, Field

PairIdType = Literal["legal", "casual"]
TxType = Literal["income", "expense", "savings"]
ImportanceType = Literal["critical", "normal"]

class RegisterRequest(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class PasswordResetRequest(BaseModel):
    email: EmailStr

class PasswordResetConfirmRequest(BaseModel):
    token: str = Field(min_length=16)
    newPassword: str = Field(min_length=8, max_length=128)

class ChangePasswordRequest(BaseModel):
    currentPassword: str
    newPassword: str = Field(min_length=8, max_length=128)

class PairUpdateItem(BaseModel):
    id: PairIdType
    email: str = Field(default="", max_length=255)
    phone: str = Field(default="", max_length=40)

class PairsUpdateRequest(BaseModel):
    pairs: List[PairUpdateItem]

class VaultCreateRequest(BaseModel):
    title: str = Field(min_length=1, max_length=160)
    category: str = Field(min_length=1, max_length=60)
    pairId: PairIdType
    importance: ImportanceType = "normal"
    identifierHint: str = Field(default="", max_length=255)
    renewalDate: Optional[str] = Field(default=None, max_length=20)
    linkedMonthlyCost: Decimal = Field(default=Decimal("0.00"), ge=Decimal("0.00"))
    notes: str = Field(default="", max_length=2000)

class TransactionCreateRequest(BaseModel):
    title: str = Field(min_length=1, max_length=160)
    type: TxType
    amount: Decimal = Field(gt=Decimal("0.00"))
    category: str = Field(min_length=1, max_length=60)
    pairId: PairIdType
    date: str = Field(min_length=4, max_length=20)
    vaultId: Optional[int] = None

class GoalCreateRequest(BaseModel):
    title: str = Field(min_length=1, max_length=160)
    subtitle: str = Field(default="", max_length=255)
    targetAmount: Decimal = Field(gt=Decimal("0.00"))
    deadline: str = Field(default="No deadline", max_length=40)
    priority: str = Field(default="Priority 1", max_length=40)

class GoalContributeRequest(BaseModel):
    amount: Decimal = Field(gt=Decimal("0.00"))
