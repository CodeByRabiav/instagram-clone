from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from src.database import get_db
from src.utils import get_current_user
from src.models.interaction import Like, Comment
from src.models.user import User
from src.schemas import CommentCreate 

router = APIRouter(prefix="/interactions", tags=["interactions"])

@router.post("/like/{post_id}")
def like_post(post_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    
    existing_like = db.query(Like).filter_by(user_id=current_user.id, post_id=post_id).first()
    
    if existing_like:
        db.delete(existing_like)
        db.commit()
        return {"message": "Unliked"}
    
    new_like = Like(user_id=current_user.id, post_id=post_id)
    db.add(new_like)
    db.commit()
    return {"message": "Liked"}



@router.post("/comment/{post_id}")
async def create_comment(
    post_id: int, 
    comment_data: CommentCreate, 
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    
    new_comment = Comment(
        text=comment_data.content, 
        post_id=post_id, 
        user_id=current_user.id
    )
    db.add(new_comment)
    db.commit()
    db.refresh(new_comment)
    return new_comment



