from typing import List, Optional
from pydantic import BaseModel, EmailStr, Field

class RegisterRequest(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    email: EmailStr
    password: str = Field(min_length=6, max_length=128)

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class PairUpdateItem(BaseModel):
    id: str
    email: str = ""
    phone: str = ""

class PairsUpdateRequest(BaseModel):
    pairs: List[PairUpdateItem]

class VaultCreateRequest(BaseModel):
    title: str = Field(min_length=1, max_length=160)
    category: str
    pairId: str
    importance: str = "normal"
    identifierHint: str = ""
    renewalDate: Optional[str] = None
    linkedMonthlyCost: int = 0
    notes: str = ""

class TransactionCreateRequest(BaseModel):
    title: str = Field(min_length=1, max_length=160)
    type: str
    amount: int = Field(gt=0)
    category: str
    pairId: str
    date: str
    vaultId: Optional[int] = None

class GoalCreateRequest(BaseModel):
    title: str = Field(min_length=1, max_length=160)
    subtitle: str = ""
    targetAmount: int = Field(gt=0)
    deadline: str = "No deadline"
    priority: str = "Priority 1"

class GoalContributeRequest(BaseModel):
    amount: int = Field(gt=0)
