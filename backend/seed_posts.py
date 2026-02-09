import random
from sqlalchemy.orm import Session
from src.database import SessionLocal
from src.models.user import User
from src.models.post import Post
from src.models.interaction import Comment
from faker import Faker

fake = Faker(['tr_TR'])
db = SessionLocal()

def seed_random_posts(posts_per_user: int = 2):
    
    users = db.query(User).all()
    
    if not users:
        print("Hata: Veritabanında kullanıcı bulunamadı! Önce seed_users.py çalıştırılmalı.")
        return

    print(f"{len(users)} kullanıcı için rastgele gönderiler oluşturuluyor...")

   
    image_categories = ["nature", "city", "technology", "architecture", "travel"]

    for user in users:
       
        num_posts = random.randint(1, posts_per_user)
        
        for _ in range(num_posts):
            category = random.choice(image_categories)
            
           
            image_url = f"https://picsum.photos/seed/{random.randint(1, 1000)}/800/800"
            
            new_post = Post(
                user_id=user.id,
                image_url=image_url,
                caption=fake.paragraph(nb_sentences=2),
               
            )
            db.add(new_post)

    try:
        db.commit()
        print(f"Başarıyla gönderiler eklendi!")
    except Exception as e:
        db.rollback()
        print(f"Hata oluştu: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    seed_random_posts(3)