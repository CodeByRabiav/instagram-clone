from sqlalchemy import Column, Integer, ForeignKey, DateTime
from sqlalchemy.sql import func
from src.database import Base

class Follow(Base):
    __tablename__ = "follows"

    
    follower_id = Column(Integer, ForeignKey("users.id"), primary_key=True)
 
    followed_id = Column(Integer, ForeignKey("users.id"), primary_key=True)
 
    created_at = Column(DateTime(timezone=True), server_default=func.now())


follows_table = Follow.__table__