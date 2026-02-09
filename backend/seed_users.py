from sqlalchemy.orm import Session
from src.database import SessionLocal
from src.models.user import User
from passlib.context import CryptContext
from faker import Faker
from src.models.post import Post
from src.models.interaction import Comment,Like
import random

fake = Faker(['tr_TR']) 
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
db = SessionLocal()

def seed_random_users(count: int = 20):
    print(f"{count} adet rastgele kullanıcı ekleniyor...")
    
    for _ in range(count):
        
        full_name = fake.name()
        username = fake.user_name().lower() + str(random.randint(1, 99))
        email = fake.email()
        bio = fake.sentence(nb_words=10)
        
        hashed_password = pwd_context.hash("password123")
        
        new_user = User(
            full_name=full_name,
            username=username,
            email=email,
            password=hashed_password,
            bio=bio,
            profile_pic="static/uploads/default.jpg" 
        )
        
        db.add(new_user)
    
    try:
        db.commit()
        print("İşlem başarıyla tamamlandı!")
    except Exception as e:
        db.rollback()
        print(f"Hata oluştu: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    seed_random_users(30) 