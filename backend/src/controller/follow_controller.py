from sqlalchemy.orm import Session
from src.models.follow import Follow

def follow_user(db: Session, follower_id: int, following_id: int):
    
    existing = db.query(Follow).filter_by(follower_id=follower_id, following_id=following_id).first()
    if not existing:
        new_follow = Follow(follower_id=follower_id, following_id=following_id)
        db.add(new_follow)
        db.commit()
        return True
    return False

def unfollow_user(db: Session, follower_id: int, following_id: int):
    follow_record = db.query(Follow).filter_by(follower_id=follower_id, following_id=following_id).first()
    if follow_record:
        db.delete(follow_record)
        db.commit()
        return True
    return False