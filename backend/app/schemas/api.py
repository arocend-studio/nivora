from decimal import Decimal
from typing import List, Literal, Optional
from pydantic import BaseModel, EmailStr, Field

PairIdType = Literal["legal", "casual"]
TxType = Literal["income", "expense", "savings", "transfer", "refund"]
ImportanceType = Literal["critical", "normal"]
AccountType = Literal["savings", "current", "cash", "wallet", "credit_card", "investment", "loan", "other"]
AccountStatus = Literal["active", "archived", "closed"]
GoalStatus = Literal["active", "paused", "completed"]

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

class AccountCreateRequest(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    accountType: AccountType = "savings"
    institution: str = Field(default="", max_length=120)
    currency: str = Field(default="INR", max_length=10)
    openingBalance: Decimal = Field(default=Decimal("0.00"))
    pairId: PairIdType = "legal"
    description: str = Field(default="", max_length=255)

class AccountUpdateRequest(BaseModel):
    name: Optional[str] = Field(default=None, min_length=1, max_length=120)
    institution: Optional[str] = Field(default=None, max_length=120)
    status: Optional[AccountStatus] = None
    pairId: Optional[PairIdType] = None
    description: Optional[str] = Field(default=None, max_length=255)

class VaultCreateRequest(BaseModel):
    title: str = Field(min_length=1, max_length=160)
    website: str = Field(default="", max_length=255)
    category: str = Field(min_length=1, max_length=60)
    pairId: PairIdType
    accountId: Optional[int] = None
    importance: ImportanceType = "normal"
    identifierHint: str = Field(default="", max_length=255)
    renewalDate: Optional[str] = Field(default=None, max_length=20)
    linkedMonthlyCost: Decimal = Field(default=Decimal("0.00"), ge=Decimal("0.00"))
    notes: str = Field(default="", max_length=2000)

class VaultUpdateRequest(BaseModel):
    title: Optional[str] = Field(default=None, min_length=1, max_length=160)
    website: Optional[str] = Field(default=None, max_length=255)
    category: Optional[str] = Field(default=None, max_length=60)
    pairId: Optional[PairIdType] = None
    importance: Optional[ImportanceType] = None
    identifierHint: Optional[str] = Field(default=None, max_length=255)
    renewalDate: Optional[str] = Field(default=None, max_length=20)
    linkedMonthlyCost: Optional[Decimal] = Field(default=None, ge=Decimal("0.00"))
    notes: Optional[str] = Field(default=None, max_length=2000)
    isArchived: Optional[bool] = None

class TransactionCreateRequest(BaseModel):
    title: str = Field(min_length=1, max_length=160)
    type: TxType
    amount: Decimal = Field(gt=Decimal("0.00"))
    category: str = Field(min_length=1, max_length=60)
    pairId: PairIdType
    date: str = Field(min_length=4, max_length=20)
    paymentMethod: str = Field(default="UPI", max_length=40)
    vaultId: Optional[int] = None
    sourceAccountId: Optional[int] = None
    destinationAccountId: Optional[int] = None
    notes: str = Field(default="", max_length=2000)
    idempotencyKey: Optional[str] = Field(default=None, max_length=80)

class TransactionImportRequest(BaseModel):
    transactions: List[TransactionCreateRequest]

class GoalCreateRequest(BaseModel):
    title: str = Field(min_length=1, max_length=160)
    subtitle: str = Field(default="", max_length=255)
    targetAmount: Decimal = Field(gt=Decimal("0.00"))
    deadline: str = Field(default="No deadline", max_length=40)
    priority: str = Field(default="Priority 1", max_length=40)

class GoalUpdateRequest(BaseModel):
    title: Optional[str] = Field(default=None, min_length=1, max_length=160)
    subtitle: Optional[str] = Field(default=None, max_length=255)
    targetAmount: Optional[Decimal] = Field(default=None, gt=Decimal("0.00"))
    deadline: Optional[str] = Field(default=None, max_length=40)
    status: Optional[GoalStatus] = None

class GoalContributeRequest(BaseModel):
    amount: Decimal = Field(gt=Decimal("0.00"))
    sourceAccountId: Optional[int] = None

class OnboardingCompleteRequest(BaseModel):
    currency: str = Field(default="INR", max_length=10)
    timezone: str = Field(default="Asia/Kolkata", max_length=64)
    pairs: Optional[List[PairUpdateItem]] = None
    initialAccount: Optional[AccountCreateRequest] = None
