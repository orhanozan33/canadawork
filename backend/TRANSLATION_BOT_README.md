# 🤖 Gelişmiş Otomatik Çeviri Bot Sistemi

## Özellikler

### ✨ Çoklu Çeviri Servisi Desteği
Sistem aşağıdaki çeviri servislerini destekler (öncelik sırasına göre):

1. **Google Translate API** - En yüksek kalite
2. **DeepL API** - Yüksek kalite, özellikle Avrupa dilleri için
3. **Azure Translator** - Microsoft'un çeviri servisi
4. **LibreTranslate** - Ücretsiz, açık kaynak (self-hosted veya public)
5. **MyMemory Translation** - Ücretsiz, limitli

### 🎯 Akıllı Bot Sistemi
- Arka planda sürekli çalışır
- Eksik çevirileri otomatik tespit eder
- Öncelik sırasına göre çeviri yapar (EN, FR → diğer diller)
- Çevirileri otomatik kaydeder

### 📝 Otomatik Dosya Güncelleme
- Çeviriler JSON formatında kaydedilir
- `npm run apply-translations` komutu ile `commonTranslations.ts` dosyasına uygulanır
- Otomatik yedek oluşturulur

## Kurulum

### 1. Environment Variables

`.env` dosyasına aşağıdaki değişkenleri ekleyin (opsiyonel):

```env
# Google Translate API (Önerilen)
GOOGLE_TRANSLATE_API_KEY=your_api_key_here

# DeepL API
DEEPL_API_KEY=your_deepl_api_key_here

# Azure Translator
AZURE_TRANSLATOR_KEY=your_azure_key_here
AZURE_TRANSLATOR_REGION=your_azure_region_here

# LibreTranslate (Self-hosted veya public)
LIBRETRANSLATE_URL=https://libretranslate.com/translate
```

**Not:** API key'leri olmadan da sistem çalışır, ancak çeviri kalitesi düşük olabilir.

### 2. API Key'leri Alma

#### Google Translate API
1. [Google Cloud Console](https://console.cloud.google.com/) → API'ler ve Hizmetler
2. "Cloud Translation API" etkinleştir
3. API key oluştur

#### DeepL API
1. [DeepL API](https://www.deepl.com/pro-api) → Ücretsiz plan
2. API key al

#### LibreTranslate (Ücretsiz)
- Public: `https://libretranslate.com/translate` (kullanım limiti var)
- Self-hosted: Kendi sunucunuzda çalıştırın

## Kullanım

### Otomatik Çeviri Botu

Bot otomatik olarak çalışır:
1. Frontend'de dil değiştiğinde bot aktif olur
2. Eksik çevirileri tespit eder
3. Backend'e gönderir
4. Backend çevirileri yapar ve kaydeder

### Çevirileri Uygulama

Çeviriler JSON formatında `translations-reports/` klasörüne kaydedilir. Bunları `commonTranslations.ts` dosyasına uygulamak için:

```bash
cd backend
npm run apply-translations
```

Bu komut:
- Tüm çeviri raporlarını okur
- `commonTranslations.ts` dosyasını günceller
- Otomatik yedek oluşturur

### Manuel Çeviri

Backend endpoint'i ile manuel çeviri yapabilirsiniz:

```bash
POST /api/v1/translations/auto-translate
Content-Type: application/json

{
  "language": "en",
  "missingTranslations": [
    {
      "key": "dashboard.welcome",
      "turkishText": "Hoş geldiniz"
    }
  ],
  "priority": true
}
```

## Sistem Mimarisi

```
Frontend Bot (autoTranslationService.ts)
    ↓
    Eksik çevirileri tespit eder
    ↓
Backend API (/api/v1/translations/auto-translate)
    ↓
Advanced Translation Service (translationService.ts)
    ↓
Çoklu çeviri servisi (Google, DeepL, Azure, LibreTranslate, MyMemory)
    ↓
Çevirileri kaydet (JSON)
    ↓
apply-translations script
    ↓
commonTranslations.ts güncelle
```

## Öncelik Sırası

1. **İngilizce (en)** - En yüksek öncelik
2. **Fransızca (fr)** - İkinci öncelik
3. **İtalyanca (it)**
4. **İspanyolca (es)**
5. **Arapça (ar)**
6. **Farsça (fa)**
7. **Çince (zh)**
8. **Japonca (ja)**
9. **Hintçe (hi)**
10. **İbranice (he)**

## Hata Yönetimi

- API hatası durumunda bir sonraki servise geçer
- Tüm servisler başarısız olursa Türkçe metni kullanır
- Hatalar console'a loglanır
- Çeviriler localStorage'a kaydedilir (fallback)

## Performans

- Rate limiting: Her çeviri arasında 200ms bekleme
- Batch processing: 10 çeviri batch'ler halinde işlenir
- Cache: Aynı çeviriler cache'lenir
- Async processing: Non-blocking çeviri işlemleri

## Güvenlik

- API key'ler environment variables'da saklanır
- Yedek dosyalar otomatik oluşturulur
- Hata durumunda güvenli fallback mekanizması

## Sorun Giderme

### Bot çalışmıyor
- Console'da hata mesajlarını kontrol edin
- Backend'in çalıştığından emin olun
- Network tab'ında API isteklerini kontrol edin

### Çeviriler uygulanmıyor
- `translations-reports/` klasöründe JSON dosyalarını kontrol edin
- `npm run apply-translations` komutunu çalıştırın
- Yedek dosyaları kontrol edin

### API hatası
- API key'lerin doğru olduğundan emin olun
- Rate limit aşılmış olabilir, bekleyin
- Alternatif servisler otomatik kullanılır

## Geliştirme

### Yeni Çeviri Servisi Ekleme

`backend/src/services/translationService.ts` dosyasına yeni servis ekleyin:

```typescript
private async translateWithNewService(
  text: string,
  targetLang: string,
  sourceLang: string
): Promise<string | null> {
  // Servis implementasyonu
}
```

Ve `translate` metoduna ekleyin:

```typescript
const services = [
  () => this.translateWithGoogle(...),
  () => this.translateWithNewService(...), // Yeni servis
  // ...
];
```

## Lisans

Bu sistem CanadaWork projesi için geliştirilmiştir.

