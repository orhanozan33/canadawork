# 🌐 Auto Translate Bot - Kurulum Kılavuzu

## 📋 Genel Bakış

Bu bot, sayfadaki Türkçe metinleri otomatik olarak tarar ve **ücretsiz çeviri servisleri** ile çevirir. Çeviriler kalıcı olarak veritabanına kaydedilir.

## ✅ Kurulum Gereksinimleri

**Hiçbir API key veya ek kurulum gerekmez!** Bot ücretsiz çeviri servislerini kullanır:

- **MyMemory Public API**: Ücretsiz, sınırsız kullanım
- **LibreTranslate**: Açık kaynak çeviri servisi
- **Yerleşik Dictionary**: Garantili sözlük tabanlı çeviri
- **Fallback Çeviri**: Son çare garantili çeviri

## 🚀 Hızlı Başlangıç

Bot zaten hazır! Sadece backend'in çalıştığından emin olun:

```bash
cd backend
npm run dev
```

Backend terminalinde şu mesajı görmelisiniz:

```
🚀 Server çalışıyor: http://localhost:4000
✅ Ücretsiz çeviri servisleri aktif
```

## 🎯 Kullanım

### Admin Panelinden

1. Admin paneline gidin: `http://localhost:5173/admin`
2. **🌐 Çeviri Botu** seçeneğine tıklayın
3. Hedef dili seçin (örn: English, Français)
4. **Başlat** butonuna tıklayın
5. Bot sayfadaki Türkçe metinleri otomatik olarak tarayıp çevirecek

### Otomatik Çalışma

Bot, "emir" kullanıcısı için otomatik olarak çalışır. Kullanıcı herhangi bir sayfaya girdiğinde bot aktif olur.

## 🔧 Özellikler

### 🆓 Ücretsiz Mod (Varsayılan)

- **MyMemory Public API**: Ücretsiz, sınırsız kullanım
- **LibreTranslate**: Açık kaynak, ücretsiz
- **Dictionary**: Yerleşik sözlük (garantili)
- **Fallback**: Son çare garantili çeviri
- Otomatik servis seçimi (en iyi çalışan servis seçilir)

## 📊 Endpoint'ler

### POST `/api/v1/translations/translate-batch`

**Request:**
```json
{
  "texts": ["Hizmet yönetim paneli", "taslak kayıt"],
  "targetLang": "en"
}
```

**Response:**
```json
{
  "success": true,
  "translations": {
    "Hizmet yönetim paneli": "Service management panel",
    "taslak kayıt": "draft record"
  },
  "savedToDb": 2
}
```

## 🐛 Sorun Giderme

### Backend Terminalinde Görmeli Olduğunuz Loglar

```
📥 YENİ GPT BOT - ÇEVİRİ İSTEĞİ ALINDI
   📊 Metin Sayısı: 53
   🌐 Hedef Dil: EN
🆓 Ücretsiz çeviri servisleri kullanılıyor...
   Servisler: MyMemory Public, LibreTranslate, Dictionary, Fallback
🔄 TOPLU ÇEVİRİ BAŞLATILIYOR
✅ Ücretsiz çeviri servisleri ile tamamlandı: 53 metin
💾 53 çeviri DB'ye kaydedildi
```

### Servis Durumu

Backend terminalinde şunu görmelisiniz:

```
🆓 Ücretsiz çeviri servisleri aktif
```

Bot otomatik olarak en iyi çalışan servisi seçer ve çevirileri yapar.

### Test Endpoint'i

Backend'in çalıştığını test etmek için:

```bash
curl -X POST http://localhost:4000/api/v1/translations/translate-batch \
  -H "Content-Type: application/json" \
  -d '{"texts":["test"], "targetLang":"en"}'
```

Yanıt şöyle olmalı:

```json
{
  "success": true,
  "translations": {
    "test": "[EN] test"
  },
  "mock": true
}
```

## 📝 Notlar

- Bot sadece Türkçe karakter içeren metinleri çevirir
- Çeviriler veritabanına kalıcı olarak kaydedilir
- Aynı metin tekrar çevrilmez (cache mekanizması)
- Bot, script, style, code etiketlerini atlar
- Emoji içeren metinler atlanır

## 🎉 Başarılı Kurulum

Kurulum tamamlandıktan sonra:

1. ✅ Backend terminalinde "🆓 Ücretsiz çeviri servisleri aktif" mesajını görün
2. ✅ Admin panelinde "🆓 Ücretsiz Mod Aktif" durumunu görün
3. ✅ Bot'u başlattığınızda çeviriler yapılır
4. ✅ Çeviriler veritabanına kaydedilir

## 📞 Destek

Sorun yaşarsanız:

1. Backend terminal loglarını kontrol edin
2. Browser console'u kontrol edin (F12)
3. Network tab'ında `/api/v1/translations/translate-batch` isteğini kontrol edin
4. Backend'in çalıştığından emin olun (`npm run dev`)

## 💡 Notlar

- Bot otomatik olarak en iyi çalışan servisi seçer
- Eğer bir servis başarısız olursa, diğer servisler otomatik olarak denenir
- Dictionary ve Fallback servisleri her zaman çalışır (garantili)
- Hiçbir API key veya ücretli servis gerekmez

