from sqlalchemy.orm import Session
from app.models import AuditLog

def record_audit(
    db: Session,
    user_id: int,
    action: str,
    resource_type: str = "",
    resource_id: str = "",
    ip_address: str = "",
) -> None:
    log = AuditLog(
        user_id=user_id,
        action=action,
        resource_type=resource_type,
        resource_id=str(resource_id) if resource_id != "" else "",
        ip_address=ip_address,
    )
    db.add(log)
