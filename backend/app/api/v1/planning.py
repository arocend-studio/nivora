from fastapi import APIRouter, Depends, Request, status
from sqlalchemy.orm import Session
from app.core.deps import get_current_user
from app.database import get_db
from app.models import User
from app.schemas.api import (
    BudgetCreateRequest,
    BudgetUpdateRequest,
    SubscriptionCreateRequest,
    SubscriptionUpdateRequest,
)
from app.services import planning_service

router = APIRouter(tags=["planning"])

@router.get("/budgets")
def list_budgets(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return planning_service.list_budgets(db, current_user)

@router.post("/budgets", status_code=status.HTTP_201_CREATED)
def create_budget(
    payload: BudgetCreateRequest,
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    ip = request.client.host if request.client else ""
    return planning_service.create_budget(db, current_user, payload, ip)

@router.put("/budgets/{budget_id}")
def update_budget(
    budget_id: int,
    payload: BudgetUpdateRequest,
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    ip = request.client.host if request.client else ""
    return planning_service.update_budget(db, current_user, budget_id, payload, ip)

@router.delete("/budgets/{budget_id}")
def delete_budget(
    budget_id: int,
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    ip = request.client.host if request.client else ""
    return planning_service.delete_budget(db, current_user, budget_id, ip)

@router.get("/subscriptions")
def list_subscriptions(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return planning_service.list_subscriptions(db, current_user)

@router.post("/subscriptions", status_code=status.HTTP_201_CREATED)
def create_subscription(
    payload: SubscriptionCreateRequest,
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    ip = request.client.host if request.client else ""
    return planning_service.create_subscription(db, current_user, payload, ip)

@router.put("/subscriptions/{sub_id}")
def update_subscription(
    sub_id: int,
    payload: SubscriptionUpdateRequest,
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    ip = request.client.host if request.client else ""
    return planning_service.update_subscription(db, current_user, sub_id, payload, ip)

@router.delete("/subscriptions/{sub_id}")
def delete_subscription(
    sub_id: int,
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    ip = request.client.host if request.client else ""
    return planning_service.delete_subscription(db, current_user, sub_id, ip)

@router.post("/subscriptions/{sub_id}/record-payment")
def record_subscription_payment(
    sub_id: int,
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    ip = request.client.host if request.client else ""
    return planning_service.record_subscription_payment(db, current_user, sub_id, ip)

@router.get("/calendar")
def get_calendar(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return planning_service.get_calendar_events(db, current_user)

@router.get("/notifications")
def get_notifications(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return planning_service.get_notifications(db, current_user)

@router.get("/reports/summary")
def get_reports(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return planning_service.get_reports_summary(db, current_user)
