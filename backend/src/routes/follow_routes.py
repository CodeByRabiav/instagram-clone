from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from src.database import get_db
from src.middleware.auth_middleware import get_current_user
from src.controller import follow_controller
from src.models.user import User

router = APIRouter(prefix="/follow", tags=["follow"])

@router.post("/{following_id}")
def follow(following_id: int, db: Session = Depends(get_db), current_email: str = Depends(get_current_user)):
    user = db.query(User).filter(User.email == current_email).first()
    success = follow_controller.follow_user(db, user.id, following_id)
    return {"status": "success" if success else "already following"}

@router.delete("/{following_id}")
def unfollow(following_id: int, db: Session = Depends(get_db), current_email: str = Depends(get_current_user)):
    user = db.query(User).filter(User.email == current_email).first()
    success = follow_controller.unfollow_user(db, user.id, following_id)
    return {"status": "unfollowed" if success else "not following"}