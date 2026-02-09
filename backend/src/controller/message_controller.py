from sqlalchemy import or_, and_
from sqlalchemy.orm import Session
from src.models.message import Message
from src.models.user import User

def send_message(db: Session, sender_id: int, receiver_id: int, content: str):
    new_msg = Message(sender_id=sender_id, receiver_id=receiver_id, content=content)
    db.add(new_msg)
    db.commit()
    db.refresh(new_msg)
    return new_msg

def get_chat_history(db: Session, user_id: int, receiver_id: int):
    
    return db.query(Message).filter(
        or_(
            and_(Message.sender_id == user_id, Message.receiver_id == receiver_id),
            and_(Message.sender_id == receiver_id, Message.receiver_id == user_id)
        )
    ).order_by(Message.timestamp.asc()).all()

def get_user_inbox(db: Session, current_user_id: int):
    sent_ids = db.query(Message.receiver_id).filter(Message.sender_id == current_user_id)
    received_ids = db.query(Message.sender_id).filter(Message.receiver_id == current_user_id)
    unique_ids = [uid[0] for uid in sent_ids.union(received_ids).all()]
    
    if not unique_ids:
        return []
    
    return db.query(User).filter(User.id.in_(unique_ids)).all()