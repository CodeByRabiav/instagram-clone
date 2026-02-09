from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from src.database import get_db
from src.utils import get_current_user
from src.controller import message_controller
from src.models.user import User
from src.schemas import MessageCreate

router = APIRouter(prefix="/messages", tags=["messages"])

@router.post("/send")
def send(msg_data: MessageCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return message_controller.send_message(db, current_user.id, msg_data.receiver_id, msg_data.content)

@router.get("/chat/{receiver_id}")
def get_chat(receiver_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return message_controller.get_chat_history(db, current_user.id, receiver_id)

@router.get("/inbox")
def read_inbox(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return message_controller.get_user_inbox(db, current_user.id)