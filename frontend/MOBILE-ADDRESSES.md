# 📱 Mobil Görüntüleme Adresleri

## ✅ Yerel Bilgisayar (Localhost)

### Önizleme Sayfası
```
http://localhost:5173/mobile-preview.html
```

### Ana Sayfa
```
http://localhost:5173
```

### Admin Panel
```
http://localhost:5173/admin
```

### Kullanıcı Paneli
```
http://localhost:5173/uye-paneli
```

### Fiyat Teklifi Sayfası
```
http://localhost:5173/fiyat-teklifi
```

---

## 📱 Mobil Cihazda Görüntüleme

### Aynı WiFi Ağındaki Cihazlar İçin

1. Bilgisayarınızın IP adresini öğrenin:
   - Windows: `ipconfig` komutunu çalıştırın
   - IP adresi genellikle `192.168.x.x` veya `10.0.x.x` formatındadır

2. Mobil cihazınızdan şu adresi açın:
   ```
   http://[BILGISAYAR-IP]:5173/mobile-preview.html
   ```
   Örnek: `http://192.168.1.100:5173/mobile-preview.html`

3. Ana sayfa için:
   ```
   http://[BILGISAYAR-IP]:5173
   ```

### Önemli Notlar

- ✅ Frontend çalışıyor olmalı: `npm run dev`
- ✅ Vite config'de `host: '0.0.0.0'` ayarlı (zaten var)
- ✅ Bilgisayar ve mobil cihaz aynı WiFi ağında olmalı
- ✅ Firewall 5173 portunu engellememeli

---

## 🌐 Ngrok ile Dışarıdan Erişim

Eğer ngrok kullanıyorsanız:

1. Ngrok'u başlatın:
   ```bash
   ngrok http 5173
   ```

2. Ngrok size bir URL verecek, örneğin:
   ```
   https://xxxx-xxxx-xxxx.ngrok-free.dev
   ```

3. Mobil cihazınızdan (herhangi bir yerden):
   ```
   https://xxxx-xxxx-xxxx.ngrok-free.dev/mobile-preview.html
   ```

---

## 🔍 Developer Tools ile Test

1. Tarayıcıda `http://localhost:5173/mobile-preview.html` açın
2. F12 ile Developer Tools'u açın
3. Toggle device toolbar (Ctrl+Shift+M / Cmd+Shift+M)
4. Mobil cihaz seçin (iPhone 12, Samsung Galaxy vb.)
5. Responsive tasarımı test edin

---

## 📋 Hızlı Test Adımları

1. Frontend'i başlatın:
   ```bash
   cd 21/frontend
   npm run dev
   ```

2. Tarayıcıda açın:
   - Önizleme: `http://localhost:5173/mobile-preview.html`
   - Ana sayfa: `http://localhost:5173`

3. Developer Tools ile mobil görünümü test edin

4. Gerçek mobil cihazda test edin (aynı WiFi'de)

