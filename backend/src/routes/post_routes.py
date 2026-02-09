from fastapi import APIRouter, Depends, File, UploadFile, Form
from sqlalchemy.orm import Session, joinedload
from src.database import get_db
from src.utils import get_current_user 
from src.controller import post_controller
from src.models.user import User, Follow
from src.models.post import Post
import shutil
import os
import uuid
from sqlalchemy import func
from src.models.interaction import Comment


router = APIRouter(prefix="/posts", tags=["posts"])


@router.post("/create")
async def create_post(
    caption: str = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_user)
):
    upload_dir = "static/posts"
    if not os.path.exists(upload_dir):
        os.makedirs(upload_dir)

    file_extension = file.filename.split(".")[-1]
    unique_filename = f"{uuid.uuid4()}.{file_extension}"
    file_location = f"{upload_dir}/{unique_filename}"

    with open(file_location, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    image_url = f"static/posts/{unique_filename}"
    return post_controller.create_new_post(db, image_url, caption, current_user.id)




@router.get("/feed")
def get_followed_feed(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
   
    followed_query = db.query(Follow.followed_id).filter(Follow.follower_id == current_user.id).all()
    followed_ids = [f[0] for f in followed_query]
    
    
    followed_ids.append(current_user.id)

   
    posts = db.query(Post).options(
        joinedload(Post.owner),     
        joinedload(Post.likes),     
        
        joinedload(Post.comments).joinedload(Comment.user) 
    ).filter(Post.user_id.in_(followed_ids))\
     .order_by(Post.created_at.desc()).all()

   
    for post in posts:
       
        post.likes_count = len(post.likes)
        post.is_liked = any(like.user_id == current_user.id for like in post.likes)
        
        
        for comment in post.comments:
            comment.content = comment.text 

    return posts


@router.get("/explore")
def get_explore_posts(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    followed_results = db.query(Follow.followed_id).filter(Follow.follower_id == current_user.id).all()
    followed_ids = [f[0] for f in followed_results]
    followed_ids.append(current_user.id)

    
    posts = db.query(Post).options(
        joinedload(Post.owner),
        joinedload(Post.likes)
    ).filter(~Post.user_id.in_(followed_ids))\
     .order_by(func.random()).limit(20).all()
    
    for post in posts:
        post.likes_count = len(post.likes)
        post.is_liked = any(like.user_id == current_user.id for like in post.likes)
    
    return posts


@router.get("/user/{user_id}")
def get_user_posts_route(user_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    posts = db.query(Post).options(
        joinedload(Post.owner),
        joinedload(Post.likes),
        joinedload(Post.comments).joinedload(Comment.user) 
    ).filter(Post.user_id == user_id)\
     .order_by(Post.created_at.desc()).all()

    for post in posts:
        post.likes_count = len(post.likes)
        post.is_liked = any(like.user_id == current_user.id for like in post.likes)

    return posts
