# Gemini 3 Pro Komutları - Canadawork Projesi

## Proje Özeti
Bu proje, Kanada'da hizmet sağlayıcıları ve müşterileri buluşturan bir platformdur. Backend (Node.js/Express/Prisma) ve Frontend (React/TypeScript) içerir.

## Yapılan İşlemler ve Komutlar

### 1. Admin Panelden Çeviri Düzenleyici Kaldırma
**Komut:**
```
Admin panelden "Çeviri Düzenleyici" tab'ını kaldır. Tüm çeviri düzenleyici ile ilgili state'leri, useEffect'leri ve render fonksiyonlarını temizle. Sadece "Form Düzenleyici" tab'ı kalsın.
```

**Dosya:** `frontend/src/pages/AdminPanel.tsx`
- `translations-editor` navigation item'ını kaldır
- `renderTranslationsEditorPage` fonksiyonunu kaldır
- Çeviri düzenleyici ile ilgili tüm state'leri kaldır (translationsLoading, translations, editingTranslation, vb.)
- İlgili useEffect'i kaldır

### 2. Background Translation Servisi Optimizasyonu
**Komut:**
```
backgroundTranslation.ts dosyasını optimize et:
- Tüm console.log, console.warn, console.error mesajlarını kaldır (performans için)
- Tarama sıklığını azalt: 3 saniye → 15 saniye
- İlk tarama gecikmesini artır: 2 saniye → 5 saniye
- MutationObserver debounce'u artır: 1 saniye → 3 saniye
- MutationObserver'da subtree: false yap (sadece direkt çocukları izle)
- Maksimum işlenen metin sayısını azalt: 50 → 20
- Her çeviri arası bekleme süresini artır: 200ms → 300ms
- Gereksiz yazım hatası düzeltme denemelerini kaldır
- Hata mesajlarını sessizce yakala (console'a yazma)
- Text node taramalarını kaldır (sadece form elementleri)
- foundCount ve savedToDb gibi kullanılmayan değişkenleri kaldır
```

**Dosya:** `frontend/src/services/backgroundTranslation.ts`

### 3. Projeyi GitHub'a Yükleme
**Komut:**
```
Projeyi GitHub'a yükle:
1. Git repository başlat: git init
2. .gitignore dosyası oluştur (node_modules, .env, dist, vb. hariç)
3. Tüm dosyaları ekle: git add .
4. İlk commit yap: git commit -m "Initial commit: Canadawork project with backend and frontend"
5. Remote ekle: git remote add origin https://github.com/orhanozan33/canadawork.git
6. Branch'i main yap: git branch -M main
7. Push et: git push -u origin main
```

### 4. Projeyi Başlatma
**Komut:**
```
Projeyi başlat:
1. Backend: cd backend && npm run dev
2. Frontend: cd frontend && npm run dev
```

## Önemli Notlar

### .gitignore İçeriği
```
node_modules/
.env
.env.local
dist/
build/
*.log
.DS_Store
Thumbs.db
translations-reports/
*.backup
```

### Backend Port
- Varsayılan: 3000 veya 5000 (backend ayarlarına göre)

### Frontend Port
- Varsayılan: 5173 (Vite default)

## Dosya Yapısı
```
21/
├── backend/          # Node.js/Express/Prisma backend
├── frontend/         # React/TypeScript frontend
├── directus-stack/   # Docker compose dosyaları
├── scripts/         # Yedekleme scriptleri
└── .gitignore       # Git ignore dosyası
```

## Teknik Detaylar

### Backend
- Framework: Express.js
- ORM: Prisma
- Language: TypeScript
- Database: PostgreSQL

### Frontend
- Framework: React 19
- Build Tool: Vite
- Language: TypeScript
- Styling: CSS Modules

## Performans İyileştirmeleri
1. Console log'ları kaldırıldı
2. Tarama sıklığı azaltıldı
3. Gereksiz DOM taramaları kaldırıldı
4. MutationObserver optimize edildi
5. Maksimum işlenen metin sayısı sınırlandı

