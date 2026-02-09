from fastapi import APIRouter, Depends, File, UploadFile, HTTPException
from sqlalchemy.orm import Session
from src.database import get_db
from src.controller import user_controller
from src.models.user import User,Follow
from src.utils import get_current_user
import shutil
import os
from src.models.follow import follows_table
from fastapi import Form 
from sqlalchemy import func
from typing import List
from src.schemas import UserSuggestionSchema


router = APIRouter(prefix="/users", tags=["users"])


@router.get("/suggestions", response_model=List[UserSuggestionSchema])
def get_suggestions(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    
    followed_query = db.query(Follow.followed_id).filter(Follow.follower_id == current_user.id).all()
    ids_to_exclude = [f[0] for f in followed_query]
    
   
    ids_to_exclude.append(current_user.id)

    
    suggestions = db.query(User).filter(~User.id.in_(ids_to_exclude))\
        .order_by(func.random()).limit(5).all()
    
    return suggestions


@router.get("/me")
def read_user_me(current_user: User = Depends(get_current_user)):
   
    return current_user

@router.put("/update")
def update_profile(bio: str, profile_pic: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    
    return user_controller.update_user_profile(db, current_user.id, bio, profile_pic)


@router.get("/search")
def search_users(username: str, db: Session = Depends(get_db)):
   
    users = db.query(User).filter(User.username.ilike(f"%{username}%")).limit(10).all()
    return users



@router.post("/update-profile")
async def update_user_profile_full(
    bio: str = Form(None),
    file: UploadFile = File(None), 
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    
    if bio is not None:
        current_user.bio = bio

    
    if file:
        upload_dir = "static/uploads"
        if not os.path.exists(upload_dir):
            os.makedirs(upload_dir)

        file_extension = file.filename.split(".")[-1]
        file_name = f"user_{current_user.id}.{file_extension}"
        file_location = f"{upload_dir}/{file_name}"

        with open(file_location, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        
        db_url = f"http://localhost:8000/static/uploads/{file_name}"
        current_user.profile_pic = db_url

    db.commit()
    return {"info": "Profil güncellendi", "profile_pic": current_user.profile_pic, "bio": current_user.bio}


@router.get("/{user_id}")
def get_user_by_id(user_id: int, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Kullanıcı bulunamadı")
    
   
    return {
        "id": user.id,
        "username": user.username,
        "full_name": user.full_name,
        "bio": user.bio,
        "profile_pic": user.profile_pic,
        "followers_count": len(user.followers), 
        "following_count": len(user.following), 
    }




@router.post("/follow/{user_id}")
def follow_user(user_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    
    if current_user.id == user_id:
        raise HTTPException(status_code=400, detail="Kendinizi takip edemezsiniz.")

    
    existing_follow = db.query(Follow).filter(
        Follow.follower_id == current_user.id,
        Follow.followed_id == user_id
    ).first()

    if existing_follow:
        db.delete(existing_follow)
        db.commit()
        return {"message": "Takibi bıraktınız"}

   
    new_follow = Follow(follower_id=current_user.id, followed_id=user_id)
    db.add(new_follow)
    db.commit()
    
    return {"message": "Takip edildi"}


@router.post("/unfollow/{user_id}")
def unfollow_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    target_user = db.query(User).filter(User.id == user_id).first()
    if not target_user:
        raise HTTPException(status_code=404, detail="Kullanıcı bulunamadı.")

    if target_user not in current_user.following:
        raise HTTPException(status_code=400, detail="Zaten takip etmiyorsunuz.")

    # Takip listesinden çıkar
    current_user.following.remove(target_user)
    db.commit()
    return {"status": "success", "message": f"{target_user.username} takipten çıkarıldı."}


@router.get("/is_following/{user_id}")
def is_following(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    target_user = db.query(User).filter(User.id == user_id).first()
    if not target_user:
        raise HTTPException(status_code=404, detail="Kullanıcı bulunamadı.")

    # Takip edilenler listesinde var mı diye bakıyoruz
    is_following_status = target_user in current_user.following
    return {"is_following": is_following_status}







