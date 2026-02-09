from sqlalchemy import Column, Integer, String, Text
from sqlalchemy.orm import relationship
from src.database import Base
from src.models.follow import Follow, follows_table 

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True, nullable=False)
    full_name = Column(String, nullable=True)
    email = Column(String, unique=True, index=True, nullable=False)
    password = Column(String, nullable=False)
    bio = Column(Text, default="")
    profile_pic = Column(String, default="default.jpg")

    
    
    posts = relationship("Post", back_populates="owner")

    
    following = relationship(
        "User",
        secondary=follows_table, 
        primaryjoin=id == Follow.follower_id,
        secondaryjoin=id == Follow.followed_id,
        backref="followers"
    )