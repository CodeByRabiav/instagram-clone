# src/controller/auth_controller.py
from sqlalchemy.orm import Session
from src.models.user import User
from src.schemas import UserCreate
from fastapi import HTTPException, status
from src.utils import verify_password, create_access_token, pwd_context 
from sqlalchemy import or_ 

def create_user(db: Session, user: UserCreate):
    
    if len(user.password.encode('utf-8')) > 72:
        raise HTTPException(status_code=400, detail="Şifre çok uzun.")
        
    hashed_pw = pwd_context.hash(user.password)
    db_user = User(
        username=user.username,
        email=user.email,
        password=hashed_pw
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user



def login_user(db: Session, login_identifier: str, password: str):
    
    user = db.query(User).filter(
        or_(User.email == login_identifier, User.username == login_identifier)
    ).first()
    
    if not user or not verify_password(password, user.password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Geçersiz kullanıcı adı/e-posta veya şifre"
        )
    
    access_token = create_access_token(data={"sub": user.email, "user_id": user.id})
    return {"access_token": access_token, "token_type": "bearer"}