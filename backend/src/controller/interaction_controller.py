from sqlalchemy.orm import Session
from src.models.post import Post 

def add_like(db: Session, post_id: int, user_id: int):
    
    post = db.query(Post).filter(Post.id == post_id).first()
    if post:
        
        db.commit()
    return {"status": "success"}

def add_comment(db: Session, post_id: int, user_id: int, content: str):
   
    return {"status": "comment added"}