# Instagram Clone – Full Stack Project

Bu proje, modern web teknolojileri kullanılarak geliştirilmiş, tam kapsamlı bir **sosyal medya uygulaması klonudur**.  
Kullanıcıların fotoğraf paylaştığı, birbirini takip ettiği ve etkileşim kurabildiği dinamik bir platform sunar.

---

##  Proje Önizlemesi

### Giris
![giris](screenshots/giris.png)

### gönderi paylasimi
![gönderi](screenshots/gönderi.png)

### kaydol
![kaydol](screenshots/kaydol.png)

### kesfet
![kesfet](screenshots/kesfet.png)

### profil
![profil](screenshots/profil.png)



---

## Teknoloji Yığını

### Backend (Python)
- Framework: **FastAPI / Flask** (proje yapısına göre)
- Veritabanı: **PostgreSQL**
- ORM: **SQLAlchemy**
- Kimlik Doğrulama: **JWT (JSON Web Tokens)**
- Dosya Yönetimi: `static/uploads` klasörü üzerinden medya barındırma

### Frontend (React)
- Kütüphane: **React.js**
- Durum Yönetimi: **Context API (AuthContext)**
- Stil: **Component-based CSS**
- İkonlar: **React Icons / Lucide**

---

## Öne Çıkan Özellikler

- **Güvenli Kayıt & Giriş**  
  Şifrelerin hashlenmesi ve JWT tabanlı oturum yönetimi

- **Post Paylaşımı**  
  Fotoğraf yükleme, açıklama ekleme ve gönderi silme

- **Etkileşim**  
  Gönderi beğenme ve yorum yapma

- **Takip Sistemi**  
  Kullanıcı takip etme, takipçi listeleri ve kişiselleştirilmiş akış

- **Mesajlaşma (DM)**  
  Kullanıcılar arası direkt mesaj altyapısı

- **Keşfet**  
  Yeni kullanıcıları ve popüler gönderileri görüntüleme

---

## Kurulum & Çalıştırma


## Backend Kurulumu

cd backend
python -m venv venv
# Windows: venv\Scripts\activate
# MacOS/Linux: source venv/bin/activate
pip install -r requirements.txt
python main.py

### Frontend Kurulumu
cd frontend
npm install
npm start
