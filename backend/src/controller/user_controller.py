from sqlalchemy.orm import Session
from src.models.user import User

def get_user_profile(db: Session, user_id: int):
    return db.query(User).filter(User.id == user_id).first()

def update_user_profile(db: Session, user_id: int, bio: str, profile_pic: str):
    db_user = db.query(User).filter(User.id == user_id).first()
    if db_user:
        db_user.bio = bio
        db_user.profile_pic = profile_pic
        db.commit()
        db.refresh(db_user)
    return db_user