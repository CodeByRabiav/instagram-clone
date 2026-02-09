from sqlalchemy.orm import Session, joinedload
from src.models.post import Post
from src.models.user import User
from src.models.interaction import Comment

def create_new_post(db: Session, image_url: str, caption: str, user_id: int):
   
    new_post = Post(image_url=image_url, caption=caption, user_id=user_id) 
    db.add(new_post)
    db.commit()
    db.refresh(new_post)
    return new_post

def get_all_posts(db: Session):
    return db.query(Post).options(
        
        joinedload(Post.owner), 
        
        joinedload(Post.comments).joinedload(Comment.user) 
    ).order_by(Post.id.desc()).all() 
    
def get_user_posts(db: Session, user_id: int):
    
    return db.query(Post).filter(
        Post.user_id == user_id
    ).order_by(Post.id.desc()).all()