from pydantic import BaseModel, EmailStr
from pydantic import BaseModel
from typing import Optional


class UserCreate(BaseModel):
    username: str
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: int
    username: str
    email: str

    class Config:
        from_attributes = True
        


class CommentCreate(BaseModel):
    content: str  
    
    

class MessageCreate(BaseModel):
    receiver_id: int
    content: str
    
    

class UserSuggestionSchema(BaseModel):
    id: int
    username: str
    full_name: Optional[str] = None
    profile_pic: Optional[str] = None

    class Config:
        from_attributes = True