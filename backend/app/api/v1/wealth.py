from fastapi import APIRouter, Depends, File, Form, Request, UploadFile, status
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from app.core.deps import get_current_user
from app.database import get_db
from app.models import User
from app.schemas.api import (
    DebtSimulateRequest,
    IntelligenceAskRequest,
    InvestmentCreateRequest,
    LiabilityCreateRequest,
)
from app.services import wealth_service

router = APIRouter(tags=["wealth"])

@router.get("/investments")
def list_investments(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return wealth_service.list_investments(db, current_user)

@router.post("/investments", status_code=status.HTTP_201_CREATED)
def create_investment(
    payload: InvestmentCreateRequest,
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    ip = request.client.host if request.client else ""
    return wealth_service.create_investment(db, current_user, payload, ip)

@router.delete("/investments/{inv_id}")
def delete_investment(
    inv_id: int,
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    ip = request.client.host if request.client else ""
    return wealth_service.delete_investment(db, current_user, inv_id, ip)

@router.get("/liabilities")
def list_liabilities(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return wealth_service.list_liabilities(db, current_user)

@router.post("/liabilities", status_code=status.HTTP_201_CREATED)
def create_liability(
    payload: LiabilityCreateRequest,
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    ip = request.client.host if request.client else ""
    return wealth_service.create_liability(db, current_user, payload, ip)

@router.delete("/liabilities/{liab_id}")
def delete_liability(
    liab_id: int,
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    ip = request.client.host if request.client else ""
    return wealth_service.delete_liability(db, current_user, liab_id, ip)

@router.post("/liabilities/simulate")
def simulate_debt(
    payload: DebtSimulateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return wealth_service.simulate_debt_payoff(db, current_user, payload)

@router.get("/documents")
def list_documents(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return wealth_service.list_documents(db, current_user)

@router.post("/documents", status_code=status.HTTP_201_CREATED)
async def upload_document(
    request: Request,
    file: UploadFile = File(...),
    title: str = Form(""),
    category: str = Form("Identity"),
    pairId: str = Form("legal"),
    expiryDate: str = Form(""),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    ip = request.client.host if request.client else ""
    return await wealth_service.upload_document(
        db, current_user, file, title, category, pairId, expiryDate, ip
    )

@router.get("/documents/{doc_id}/download")
def download_document(
    doc_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    doc, path = wealth_service.get_document_path(db, current_user, doc_id)
    return FileResponse(path, media_type=doc.mime_type, filename=doc.filename)

@router.delete("/documents/{doc_id}")
def delete_document(
    doc_id: int,
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    ip = request.client.host if request.client else ""
    return wealth_service.delete_document(db, current_user, doc_id, ip)

@router.get("/intelligence/overview")
def intelligence_overview(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return wealth_service.get_intelligence_overview(db, current_user)

@router.post("/intelligence/ask")
def intelligence_ask(
    payload: IntelligenceAskRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return wealth_service.answer_financial_question(db, current_user, payload.question)
