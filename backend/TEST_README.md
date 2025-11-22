# 🧪 Çeviri API Test Dosyaları

## 📁 Dosyalar

- `test-libretranslate.ts` - LibreTranslate API testi
- `test-mymemory.ts` - MyMemory Public API testi

## 🚀 Nasıl Çalıştırılır?

### ÖNEMLİ: Doğru dizinde olmalısınız!

```bash
# 1. Backend dizinine gidin
cd "C:\Users\orhan\OneDrive\Masaüstü\canadawork\armut_code_2025-11-16_13-22-03\backend"

# 2. Test dosyasını çalıştırın
npx ts-node test-libretranslate.ts
# veya
npx ts-node test-mymemory.ts
```

## ⚠️ Hata: "Cannot find module"

Eğer bu hatayı alıyorsanız:

1. **Doğru dizinde olduğunuzdan emin olun:**
   ```bash
   cd "C:\Users\orhan\OneDrive\Masaüstü\canadawork\armut_code_2025-11-16_13-22-03\backend"
   ```

2. **Dosyanın var olduğunu kontrol edin:**
   ```bash
   dir test-*.ts
   ```

3. **Tam yol ile çalıştırın:**
   ```bash
   npx ts-node "C:\Users\orhan\OneDrive\Masaüstü\canadawork\armut_code_2025-11-16_13-22-03\backend\test-libretranslate.ts"
   ```

## 📊 Test Sonuçları

### LibreTranslate API
- ❌ Çalışmıyor (rate limit veya HTML dönüyor)

### MyMemory Public API
- ✅ Normal kullanımda çalışır
- ⚠️ Rate limit'e takılabilir (çok fazla test yapıldığında)

## 💡 Not

Test dosyaları sadece API'lerin çalışıp çalışmadığını kontrol etmek içindir. 
Asıl bot zaten ücretsiz servisleri kullanıyor ve çalışıyor!



