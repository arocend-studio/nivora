from fastapi import APIRouter, Depends, Query, Request, status
from sqlalchemy.orm import Session
from app.core.deps import get_current_user
from app.database import get_db
from app.models import User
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
from app.services import workspace_service

router = APIRouter(tags=["workspace"])

@router.get("/workspace")
def get_workspace(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return workspace_service.get_workspace_data(db, current_user)

@router.get("/dashboard/summary")
def get_dashboard_summary(
    pairId: str | None = Query(default=None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return workspace_service.get_dashboard_summary(db, current_user, pairId)

@router.post("/onboarding/complete")
def complete_onboarding(
    payload: OnboardingCompleteRequest,
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    ip = request.client.host if request.client else ""
    return workspace_service.complete_onboarding(db, current_user, payload, ip)

@router.put("/pairs")
def update_pairs(
    payload: PairsUpdateRequest,
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    ip = request.client.host if request.client else ""
    return workspace_service.update_user_pairs(db, current_user, payload, ip)

@router.post("/accounts", status_code=status.HTTP_201_CREATED)
def create_account(
    payload: AccountCreateRequest,
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    ip = request.client.host if request.client else ""
    return workspace_service.create_account(db, current_user, payload, ip)

@router.put("/accounts/{account_id}")
def update_account(
    account_id: int,
    payload: AccountUpdateRequest,
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    ip = request.client.host if request.client else ""
    return workspace_service.update_account(db, current_user, account_id, payload, ip)

@router.delete("/accounts/{account_id}")
def delete_account(
    account_id: int,
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    ip = request.client.host if request.client else ""
    return workspace_service.delete_account(db, current_user, account_id, ip)

@router.post("/vault", status_code=status.HTTP_201_CREATED)
def create_vault_item(
    payload: VaultCreateRequest,
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    ip = request.client.host if request.client else ""
    return workspace_service.create_vault_item(db, current_user, payload, ip)

@router.put("/vault/{item_id}")
def update_vault_item(
    item_id: int,
    payload: VaultUpdateRequest,
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    ip = request.client.host if request.client else ""
    return workspace_service.update_vault_item(db, current_user, item_id, payload, ip)

@router.delete("/vault/{item_id}")
def delete_vault_item(
    item_id: int,
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    ip = request.client.host if request.client else ""
    return workspace_service.delete_vault_item(db, current_user, item_id, ip)

@router.post("/transactions", status_code=status.HTTP_201_CREATED)
def create_transaction(
    payload: TransactionCreateRequest,
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    ip = request.client.host if request.client else ""
    return workspace_service.create_transaction(db, current_user, payload, ip)

@router.post("/transactions/import", status_code=status.HTTP_201_CREATED)
def import_transactions(
    payload: TransactionImportRequest,
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    ip = request.client.host if request.client else ""
    return workspace_service.import_transactions(db, current_user, payload, ip)

@router.delete("/transactions/{tx_id}")
def delete_transaction(
    tx_id: int,
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    ip = request.client.host if request.client else ""
    return workspace_service.delete_transaction(db, current_user, tx_id, ip)

@router.post("/goals", status_code=status.HTTP_201_CREATED)
def create_goal(
    payload: GoalCreateRequest,
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    ip = request.client.host if request.client else ""
    return workspace_service.create_goal(db, current_user, payload, ip)

@router.put("/goals/{goal_id}")
def update_goal(
    goal_id: int,
    payload: GoalUpdateRequest,
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    ip = request.client.host if request.client else ""
    return workspace_service.update_goal(db, current_user, goal_id, payload, ip)

@router.delete("/goals/{goal_id}")
def delete_goal(
    goal_id: int,
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    ip = request.client.host if request.client else ""
    return workspace_service.delete_goal(db, current_user, goal_id, ip)

@router.post("/goals/{goal_id}/contribute")
def contribute_goal(
    goal_id: int,
    payload: GoalContributeRequest,
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    ip = request.client.host if request.client else ""
    return workspace_service.contribute_to_goal(db, current_user, goal_id, payload, ip)
