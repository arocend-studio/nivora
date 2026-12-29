from decimal import Decimal
from typing import List, Literal, Optional
from pydantic import BaseModel, EmailStr, Field

PairIdType = Literal["legal", "casual"]
TxType = Literal["income", "expense", "savings", "transfer", "refund"]
ImportanceType = Literal["critical", "normal"]
AccountType = Literal["savings", "current", "cash", "wallet", "credit_card", "investment", "loan", "other"]
AccountStatus = Literal["active", "archived", "closed"]
GoalStatus = Literal["active", "paused", "completed"]
BudgetPeriod = Literal["monthly", "weekly", "annual"]
BudgetPairScope = Literal["all", "legal", "casual"]
SubFrequency = Literal["monthly", "yearly", "weekly"]
SubStatus = Literal["active", "paused", "cancelled"]
AssetType = Literal["stock", "mutual_fund", "etf", "fd", "gold", "bond", "other"]
DebtStrategy = Literal["avalanche", "snowball"]

class RegisterRequest(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)

class LoginRequest(BaseModel):
    email: EmailStr
    password: str
    mfaCode: Optional[str] = None

class MfaVerifyRequest(BaseModel):
    code: str = Field(min_length=6, max_length=20)

class AccountDeleteRequest(BaseModel):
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

class BudgetCreateRequest(BaseModel):
    category: str = Field(min_length=1, max_length=60)
    period: BudgetPeriod = "monthly"
    pairId: BudgetPairScope = "all"
    limitAmount: Decimal = Field(gt=Decimal("0.00"))
    alertThresholdPct: int = Field(default=80, ge=10, le=100)

class BudgetUpdateRequest(BaseModel):
    limitAmount: Optional[Decimal] = Field(default=None, gt=Decimal("0.00"))
    alertThresholdPct: Optional[int] = Field(default=None, ge=10, le=100)

class SubscriptionCreateRequest(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    amount: Decimal = Field(gt=Decimal("0.00"))
    frequency: SubFrequency = "monthly"
    category: str = Field(default="Subscription", max_length=60)
    pairId: PairIdType = "casual"
    nextRenewalDate: str = Field(min_length=4, max_length=20)
    trialEndDate: Optional[str] = Field(default=None, max_length=20)
    accountId: Optional[int] = None
    vaultId: Optional[int] = None

class SubscriptionUpdateRequest(BaseModel):
    name: Optional[str] = Field(default=None, min_length=1, max_length=120)
    amount: Optional[Decimal] = Field(default=None, gt=Decimal("0.00"))
    frequency: Optional[SubFrequency] = None
    nextRenewalDate: Optional[str] = Field(default=None, max_length=20)
    status: Optional[SubStatus] = None

class InvestmentCreateRequest(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    assetType: AssetType = "mutual_fund"
    pairId: PairIdType = "legal"
    quantity: Decimal = Field(gt=Decimal("0"))
    avgCost: Decimal = Field(ge=Decimal("0"))
    currentPrice: Decimal = Field(ge=Decimal("0"))

class LiabilityCreateRequest(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    pairId: PairIdType = "legal"
    principal: Decimal = Field(gt=Decimal("0"))
    outstandingBalance: Decimal = Field(ge=Decimal("0"))
    interestRate: Decimal = Field(default=Decimal("0.00"), ge=Decimal("0.00"), le=Decimal("100.00"))
    emi: Decimal = Field(default=Decimal("0.00"), ge=Decimal("0.00"))
    dueDay: int = Field(default=5, ge=1, le=31)

class DebtSimulateRequest(BaseModel):
    strategy: DebtStrategy = "avalanche"
    extraMonthlyPayment: Decimal = Field(default=Decimal("0.00"), ge=Decimal("0.00"))

class IntelligenceAskRequest(BaseModel):
    question: str = Field(min_length=2, max_length=300)
