from fastapi import APIRouter, Depends, Request, status
from sqlalchemy.orm import Session
from app.core.deps import get_current_user
from app.database import get_db
from app.models import User
from app.schemas.api import (
    GoalContributeRequest,
    GoalCreateRequest,
    PairsUpdateRequest,
    TransactionCreateRequest,
    VaultCreateRequest,
)
from app.services import workspace_service

router = APIRouter(tags=["workspace"])

@router.get("/workspace")
def get_workspace(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return workspace_service.get_workspace_data(db, current_user)

@router.put("/pairs")
def update_pairs(
    payload: PairsUpdateRequest,
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    ip = request.client.host if request.client else ""
    return workspace_service.update_user_pairs(db, current_user, payload, ip)

@router.post("/vault", status_code=status.HTTP_201_CREATED)
def create_vault_item(
    payload: VaultCreateRequest,
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    ip = request.client.host if request.client else ""
    return workspace_service.create_vault_item(db, current_user, payload, ip)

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
