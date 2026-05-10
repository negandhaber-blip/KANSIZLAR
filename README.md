# KANSIZLAR Haber Sitesi

Modern, mobil uyumlu haber platformu. Admin ve Mareşal yetkilendirme sistemi, real-time bildirimler, mesajlaşma ve daha fazlası.

## Özellikler

### Haber Yönetimi
- ✅ Admin/Mareşal tarafından haber yayınlama
- ✅ Kategori bazlı haber organizasyonu
- ✅ Kapak fotoğrafı ve galeri desteği
- ✅ Video desteği (URL ve MP4)
- ✅ Öne çıkan haberler
- ✅ Görüntülenme sayacı

### Kullanıcı Sistemi
- ✅ Kayıt/Giriş (JWT tabanlı)
- ✅ Profil yönetimi
- ✅ Avatar yükleme
- ✅ Rol bazlı yetkilendirme (Admin, Mareşal, Kullanıcı)
- ✅ Kaydedilen ve beğenilen haberler

### Etkileşim
- ✅ Yorum sistemi (yanıtlama ve beğenme)
- ✅ Real-time bildirimler (yorum beğeni/yanıt)
- ✅ Kullanıcılar arası mesajlaşma
- ✅ Admin'e mesaj gönderme

### Admin Paneli
- ✅ Kullanıcı yönetimi
- ✅ Mareşal atama
- ✅ Haber oluşturma/düzenleme/silme
- ✅ Kategori yönetimi
- ✅ İstatistikler

### Tasarım
- ✅ Modern, siyah-gri tema
- ✅ Dark/Light mode
- ✅ Mobil uyumlu (responsive)
- ✅ Okunmamış bildirimler için kırmızı gösterge

## Teknoloji Stack

### Backend
- Node.js + Express
- MongoDB + Mongoose
- JWT Authentication
- Socket.io (Real-time)
- Multer (File Upload)

### Frontend
- React 18
- Tailwind CSS
- Zustand (State Management)
- React Router
- Axios
- Socket.io-client

## Kurulum

### Gereksinimler
- Node.js (v18+)
- MongoDB (v6+)

### Backend Kurulumu

```bash
cd backend
npm install
```

`.env` dosyasını düzenleyin:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/kansizlar
JWT_SECRET=your_secret_key_here
JWT_EXPIRE=7d
NODE_ENV=development
```

Sunucuyu başlatın:
```bash
npm run dev
```

### Frontend Kurulumu

```bash
cd frontend
npm install
```

Geliştirme sunucusunu başlatın:
```bash
npm run dev
```

Varsayılan olarak:
- Backend: http://localhost:5000
- Frontend: http://localhost:5173

## Varsayılan Kategoriler

Kurulum sonrası `/api/categories` endpoint'inden aşağıdaki kategoriler oluşturulabilir:

- Gündem
- Spor
- Teknoloji
- Magazin
- Ekonomi
- Sağlık
- Dünya
- Kültür

## Kullanıcı Rolleri

| Rol | Açıklama |
|-----|----------|
| user | Standart kullanıcı (yorum, beğeni, kaydetme) |
| marshal | Haber yayınlama yetkisi |
| admin | Tüm yetkiler + kullanıcı yönetimi |

## API Endpoints

### Auth
- `POST /api/auth/register` - Kayıt
- `POST /api/auth/login` - Giriş
- `GET /api/auth/me` - Mevcut kullanıcı

### News
- `GET /api/news` - Haber listesi
- `GET /api/news/slug/:slug` - Haber detayı
- `POST /api/news` - Haber oluştur (Marshal/Admin)
- `PUT /api/news/:id` - Haber güncelle
- `DELETE /api/news/:id` - Haber sil

### Users
- `GET /api/users` - Kullanıcı listesi (Admin)
- `PUT /api/users/:id/role` - Rol değiştirme (Admin)

### Comments
- `POST /api/comments` - Yorum ekle
- `POST /api/comments/:id/reply` - Yanıt ekle
- `POST /api/comments/:id/like` - Yorum beğen

### Messages
- `POST /api/messages` - Mesaj gönder
- `GET /api/messages/conversations` - Konuşma listesi
- `GET /api/messages/:userId` - Mesajları getir

### Notifications
- `GET /api/notifications` - Bildirimler
- `PUT /api/notifications/:id/read` - Okundu işaretle

## Ekran Görüntüleri

*Yakında eklenecek*

## Geliştirici

**KANSIZLAR** - Haber Platformu

## Lisans

MIT License
