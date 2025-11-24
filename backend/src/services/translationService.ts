import { env } from "../core/env";
import fs from "fs";
import path from "path";

/**
 * Gelişmiş Çeviri Servisi
 * Çoklu çeviri API desteği ile otomatik çeviri yapar
 */
export class AdvancedTranslationService {
  private static instance: AdvancedTranslationService;
  private translationCache: Map<string, string> = new Map();

  private constructor() {}

  static getInstance(): AdvancedTranslationService {
    if (!AdvancedTranslationService.instance) {
      AdvancedTranslationService.instance = new AdvancedTranslationService();
    }
    return AdvancedTranslationService.instance;
  }

  /**
   * Yazım hatası düzeltme - Türkçe metinlerde yaygın hataları düzeltir
   */
  private fixSpellingErrors(text: string): string {
    let fixedText = text;
    
    // BOZUK KELİME BİRLEŞMELERİNİ DÜZELT
    // DHouseam -> House am (baştaki tek harfi kaldır ve boşluk ekle)
    fixedText = fixedText.replace(/^D([A-Z][a-z]+)(am|AM)$/i, '$1 $2');
    // Benzer pattern'ler: XHouseam -> House am
    fixedText = fixedText.replace(/^[A-Z]([A-Z][a-z]+)(am|AM)$/i, '$1 $2');
    // houseam -> house am
    fixedText = fixedText.replace(/([a-z]+)(am|AM)$/i, (match: string, p1: string, p2: string) => {
      if (p1 && p1.length > 3 && p2 && p2.toLowerCase() === 'am') {
        return p1 + ' ' + p2.toLowerCase();
      }
      return match;
    });
    
    // Büyük harf + küçük harf geçişlerinde boşluk ekle (DHouseAm -> D House Am)
    fixedText = fixedText.replace(/([A-Z][a-z]+)([A-Z][a-z]+)/g, '$1 $2');
    // Baştaki tek harfi ayır (DHouse -> D House)
    fixedText = fixedText.replace(/^([A-Z])([A-Z][a-z]+)/g, '$1 $2');
    
    const spellingFixes: Record<string, string> = {
      // Yaygın yazım hataları
      "nisan": "Nişan",
      "nisan": "Nişan",
      "gunduz": "Gündüz",
      "gunduz": "Gündüz",
      "egitim": "Eğitim",
      "egitim": "Eğitim",
      "egitmen": "Eğitmen",
      "egitmen": "Eğitmen",
      "sinif": "Sınıf",
      "sinif": "Sınıf",
      "sinav": "Sınav",
      "sinav": "Sınav",
      "atolye": "Atölye",
      "atolye": "Atölye",
      "saglanacak": "Sağlanacak",
      "saglanacak": "Sağlanacak",
      "saglanir": "Sağlanır",
      "saglanir": "Sağlanır",
      "saglanacak": "Sağlanacak",
      "materyal": "Materyal",
      "materyal": "Materyal",
      "format": "Format",
      "formati": "Formatı",
      "formati": "Formatı",
      "konusma": "Konuşma",
      "konusma": "Konuşma",
      "dinleme": "Dinleme",
      "yazma": "Yazma",
      "gramer": "Gramer",
      "hazirlik": "Hazırlık",
      "hazirlik": "Hazırlık",
      "baslangic": "Başlangıç",
      "baslangic": "Başlangıç",
      "orta": "Orta",
      "ileri": "İleri",
      "ders": "Ders",
      "lokasyonu": "Lokasyonu",
      "lokasyonu": "Lokasyonu",
      "odak": "Odak",
      "fieldi": "Alanı",
      "fieldi": "Alanı",
      "hedefi": "Hedefi",
      "suresi": "Süresi",
      "sikligi": "Sıklığı",
      "sikligi": "Sıklığı",
      "yas": "Yaş",
      "grubu": "Grubu",
      "houseiye": "Seviye",
      "houseiye": "Seviye",
      "housei": "Evi",
      "housei": "Evi",
      "satis": "Satış",
      "satis": "Satış",
      "yonetim": "Yönetim",
      "yonetim": "Yönetim",
      "teknik": "Teknik",
      "uzmanlik": "Uzmanlık",
      "uzmanlik": "Uzmanlık",
      "dijital": "Dijital",
      "kanallar": "Kanallar",
      "sosyal": "Sosyal",
      "medya": "Medya",
      "pazaryeri": "Pazaryeri",
      "aylik": "Aylık",
      "butce": "Bütçe",
      "butce": "Bütçe",
      "analiz": "Analiz",
      "araclari": "Araçları",
      "calisma": "Çalışma",
      "calisma": "Çalışma",
      "duzeni": "Düzeni",
      "duzeni": "Düzeni",
      "vardiyali": "Vardiyalı",
      "vardiyali": "Vardiyalı",
      "esnek": "Esnek",
      "sabah": "Sabah",
      "ogleden": "Öğleden",
      "ogleden": "Öğleden",
      "sonra": "Sonra",
      "aksam": "Akşam",
      "aksam": "Akşam",
      "hafta": "Hafta",
      "sonu": "Sonu",
      "ici": "İçi",
      "ici": "İçi",
      "tam": "Tam",
      "gun": "Gün",
      "gun": "Gün",
      "yarim": "Yarım",
      "yarim": "Yarım",
      "gece": "Gece",
      "gunluk": "Günlük",
      "gunluk": "Günlük",
      "haftalik": "Haftalık",
      "haftalik": "Haftalık",
      "aylik": "Aylık",
      "aylik": "Aylık",
      "kararsiz": "Kararsız",
      "kararsiz": "Kararsız",
      "elden": "Elden",
      "posta": "Posta",
      "kutusu": "Kutusu",
      "etkinlik": "Etkinlik",
      "magaza": "Mağaza",
      "magaza": "Mağaza",
      "avm": "AVM",
      "dagitim": "Dağıtım",
      "dagitim": "Dağıtım",
      "yontemi": "Yöntemi",
      "yontemi": "Yöntemi",
      "materyal": "Materyal",
      "temini": "Temini",
      "brosur": "Broşür",
      "brosur": "Broşür",
      "afis": "Afiş",
      "afis": "Afiş",
      "hazir": "Hazır",
      "hazir": "Hazır",
      "baski": "Baskı",
      "baski": "Baskı",
      "hizmeti": "Hizmeti",
      "talep": "Talep",
      "dugun": "Düğün",
      "dugun": "Düğün",
      "mezuniyet": "Mezuniyet",
      "dogum": "Doğum",
      "dogum": "Doğum",
      "gunu": "Günü",
      "gunu": "Günü",
      "kurumsal": "Kurumsal",
      "ozel": "Özel",
      "ozel": "Özel",
      "davet": "Davet",
      "tarihi": "Tarihi",
      "katilimci": "Katılımcı",
      "katilimci": "Katılımcı",
      "sayisi": "Sayısı",
      "sayisi": "Sayısı",
      "misafir": "Misafir",
      "kisi": "Kişi",
      "kisi": "Kişi",
      "mekan": "Mekan",
      "mekan": "Mekan",
      "turu": "Türü",
      "turu": "Türü",
      "stili": "Stili",
      "tercih": "Tercih",
      "edilen": "Edilen",
      "bolge": "Bölge",
      "bolge": "Bölge",
      "butce": "Bütçe",
      "butce": "Bütçe",
      "araligi": "Aralığı",
      "araligi": "Aralığı",
      "talep": "Talep",
      "edilen": "Edilen",
      "hizmet": "Hizmet",
      "icerigi": "İçeriği",
      "icerigi": "İçeriği",
      "dekorasyon": "Dekorasyon",
      "catering": "Catering",
      "muzik": "Müzik",
      "muzik": "Müzik",
      "sunucu": "Sunucu",
      "fotograf": "Fotoğraf",
      "fotograf": "Fotoğraf",
      "video": "Video",
      "kurulum": "Kurulum",
      "teslim": "Teslim",
      "hedef": "Hedef",
      "tarih": "Tarih",
      "saat": "Saat",
      "dilimi": "Dilimi",
      "daire": "Daire",
      "mustakil": "Müstakil",
      "mustakil": "Müstakil",
      "ev": "Ev",
      "ofis": "Ofis",
      "dukkan": "Dükkan",
      "dukkan": "Dükkan",
      "magaza": "Mağaza",
      "magaza": "Mağaza",
      "villa": "Villa",
      "plaza": "Plaza",
      "depo": "Depo",
      "restoran": "Restoran",
      "site": "Site",
      "tesis": "Tesis",
      "sanayi": "Sanayi",
      "isyeri": "İşyeri",
      "isyeri": "İşyeri",
      // Malzeme yazım hataları
      "ahsap": "ahşap",
      "Ahsap": "Ahşap",
      "AHŞAP": "Ahşap",
      "ahsap": "ahşap",
      "celik": "çelik",
      "Celik": "Çelik",
      "CELIK": "Çelik",
      "celik": "çelik",
      // Diğer yaygın yazım hataları
      "aluminyum": "Alüminyum",
      "aluminyum": "alüminyum",
      "Aluminyum": "Alüminyum",
      "paslanmaz": "Paslanmaz",
      "paslanmaz": "paslanmaz",
      "Paslanmaz": "Paslanmaz",
      "demir": "Demir",
      "demir": "demir",
      "Demir": "Demir",
      "beton": "Beton",
      "beton": "beton",
      "Beton": "Beton",
      "plastik": "Plastik",
      "plastik": "plastik",
      "Plastik": "Plastik",
      "metal": "Metal",
      "metal": "metal",
      "Metal": "Metal",
      "cam": "Cam",
      "cam": "cam",
      "Cam": "Cam",
      "pvc": "PVC",
      "pvc": "PVC",
      "PVC": "PVC",
      // Yazım hatası düzeltmeleri - joblem -> problem
      "joblem": "Problem",
      "Joblem": "Problem",
      "JOBLEM": "Problem",
      "joblem turu": "Problem Türü",
      "joblem türü": "Problem Türü",
      "Joblem Turu": "Problem Türü",
      "Joblem Türü": "Problem Türü",
      "JOBLEM TURU": "Problem Türü",
      "JOBLEM TÜRÜ": "Problem Türü",
      // Yazım hatası düzeltmeleri - Adandrtising -> Advertising
      "adandrtising distribution": "Advertising Distribution",
      "Adandrtising Distribution": "Advertising Distribution",
      "ADANDRTISING DISTRIBUTION": "Advertising Distribution",
      "adandrtising": "Advertising",
      "Adandrtising": "Advertising",
      "ADANDRTISING": "Advertising",
      // Bozuk kelime düzeltmeleri - DHouseam -> House am
      "dhouseam": "House am",
      "DHouseam": "House am",
      "DHOUSEAM": "House am",
      "dhouse": "House",
      "DHouse": "House",
      // Yaygın bozuk kelime desenleri
      "houseam": "House am",
      "Houseam": "House am",
      "house am": "House am",
      "House am": "House am",
      // Diğer bozuk desenler
      "dhouse am": "House am",
      "DHouse am": "House am",
      "d houseam": "House am",
      "d house am": "House am",
      // Yazım hatası düzeltmeleri - Türkçe karakterler eksik olan kelimeler
      "kapi": "Kapı",
      "Kapi": "Kapı",
      "KAPI": "Kapı",
      "yuksekligi": "Yüksekliği",
      "Yuksekligi": "Yüksekliği",
      "YUKSEKLIGI": "Yüksekliği",
      "yukseklik": "Yükseklik",
      "Yukseklik": "Yükseklik",
      "YUKSEKLIK": "Yükseklik",
      "genisligi": "Genişliği",
      "Genisligi": "Genişliği",
      "GENISLIGI": "Genişliği",
      "genislik": "Genişlik",
      "Genislik": "Genişlik",
      "GENISLIK": "Genişlik",
      "derinligi": "Derinliği",
      "Derinligi": "Derinliği",
      "DERINLIGI": "Derinliği",
      "derinlik": "Derinlik",
      "Derinlik": "Derinlik",
      "DERINLIK": "Derinlik",
      // "Kapi Yuksekligi" -> "Kapı Yüksekliği" gibi kombinasyonlar
      "kapi yuksekligi": "Kapı Yüksekliği",
      "Kapi Yuksekligi": "Kapı Yüksekliği",
      "KAPI YUKSEKLIGI": "Kapı Yüksekliği",
      "kapi genisligi": "Kapı Genişliği",
      "Kapi Genisligi": "Kapı Genişliği",
      "KAPI GENISLIGI": "Kapı Genişliği",
    };
    
    // Önce dictionary'deki tam eşleşmeleri kontrol et
    const lowerText = text.toLowerCase();
    for (const [error, correct] of Object.entries(spellingFixes)) {
      if (lowerText === error || lowerText.includes(error)) {
        // Kelime sınırlarını kontrol et
        const regex = new RegExp(`\\b${error}\\b`, 'gi');
        fixedText = fixedText.replace(regex, (match) => {
          // İlk harf büyükse, düzeltilmiş versiyonun da ilk harfini büyük yap
          if (match[0] === match[0].toUpperCase()) {
            return correct.charAt(0).toUpperCase() + correct.slice(1);
          }
          return correct;
        });
      }
    }
    
    // Otomatik Türkçe karakter düzeltme - yaygın yazım hatalarını düzelt
    // Türkçe karakterlerin yazım hatalarını otomatik düzelt
    const turkishCharFixes: Record<string, string> = {
      // ü -> u hataları (yaygın kelimeler)
      'kapi': 'kapı',
      'yuksek': 'yüksek',
      'yukseklik': 'yükseklik',
      'yuksekligi': 'yüksekliği',
      'genis': 'geniş',
      'genislik': 'genişlik',
      'genisligi': 'genişliği',
      'derin': 'derin',
      'derinlik': 'derinlik',
      'derinligi': 'derinliği',
      'islem': 'işlem',
      'islem turu': 'işlem türü',
      'islem türü': 'işlem türü',
      'tur': 'tür',
      'turu': 'türü',
      'malzeme': 'malzeme',
      'aciliyet': 'aciliyet',
      'notlar': 'notlar',
      'ek notlar': 'ek notlar',
      // ı -> i hataları
      'yuksekligi': 'yüksekliği', // zaten var ama tekrar kontrol
      'genisligi': 'genişliği',
      'derinligi': 'derinliği',
      // İ -> I hataları (başta büyük harf)
      'Islem': 'İşlem',
      'Islem Turu': 'İşlem Türü',
      'Islem Türü': 'İşlem Türü',
      'Tur': 'Tür',
      'Turu': 'Türü',
      // ş -> s hataları
      'genis': 'geniş',
      'genislik': 'genişlik',
      'genisligi': 'genişliği',
      'islem': 'işlem',
      // ç -> c hataları
      'celik': 'çelik',
      'Celik': 'Çelik',
      // ğ -> g hataları
      'yuksek': 'yüksek',
      'yukseklik': 'yükseklik',
      'yuksekligi': 'yüksekliği',
      // ö -> o hataları
      'yonetim': 'yönetim',
      'Yonetim': 'Yönetim',
    };
    
    // Otomatik düzeltme - kelime bazında
    const words = fixedText.split(/\s+/);
    const correctedWords = words.map(word => {
      const lowerWord = word.toLowerCase();
      
      // Dictionary'de varsa kullan
      if (turkishCharFixes[lowerWord]) {
        const corrected = turkishCharFixes[lowerWord];
        // Orijinal kelimenin büyük/küçük harf durumunu koru
        if (word[0] === word[0].toUpperCase()) {
          return corrected.charAt(0).toUpperCase() + corrected.slice(1);
        }
        return corrected;
      }
      
      // GENEL TÜRKÇE KARAKTER DÜZELTME - Yaygın hataları otomatik düzelt
      // ü -> u hataları
      if (lowerWord.includes('u') && !lowerWord.includes('ü')) {
        // Yaygın ü->u hataları
        const uToUPatterns: Record<string, string> = {
          'kapi': 'kapı', 'yuksek': 'yüksek', 'genis': 'geniş', 'yonetim': 'yönetim',
          'islem': 'işlem', 'tur': 'tür', 'turu': 'türü', 'yonetim': 'yönetim'
        };
        for (const [wrong, correct] of Object.entries(uToUPatterns)) {
          if (lowerWord.includes(wrong)) {
            word = word.replace(new RegExp(wrong, 'gi'), correct);
            break;
          }
        }
      }
      
      // ı -> i hataları (başta büyük harf)
      if (word[0] === 'I' && word.length > 1 && word[1] !== 'ı') {
        word = 'İ' + word.slice(1);
      }
      
      // ş -> s hataları
      if (lowerWord.includes('s') && !lowerWord.includes('ş')) {
        const sToSPatterns: Record<string, string> = {
          'genis': 'geniş', 'islem': 'işlem'
        };
        for (const [wrong, correct] of Object.entries(sToSPatterns)) {
          if (lowerWord.includes(wrong)) {
            word = word.replace(new RegExp(wrong, 'gi'), correct);
            break;
          }
        }
      }
      
      // ç -> c hataları
      if (lowerWord.includes('c') && !lowerWord.includes('ç')) {
        const cToCPatterns: Record<string, string> = {
          'celik': 'çelik'
        };
        for (const [wrong, correct] of Object.entries(cToCPatterns)) {
          if (lowerWord.includes(wrong)) {
            word = word.replace(new RegExp(wrong, 'gi'), correct);
            break;
          }
        }
      }
      
      // ğ -> g hataları
      if (lowerWord.includes('g') && !lowerWord.includes('ğ')) {
        const gToGPatterns: Record<string, string> = {
          'yuksek': 'yüksek', 'saglan': 'sağlan'
        };
        for (const [wrong, correct] of Object.entries(gToGPatterns)) {
          if (lowerWord.includes(wrong)) {
            word = word.replace(new RegExp(wrong, 'gi'), correct);
            break;
          }
        }
      }
      
      // ö -> o hataları
      if (lowerWord.includes('o') && !lowerWord.includes('ö')) {
        const oToOPatterns: Record<string, string> = {
          'yonetim': 'yönetim', 'yonetim': 'yönetim'
        };
        for (const [wrong, correct] of Object.entries(oToOPatterns)) {
          if (lowerWord.includes(wrong)) {
            word = word.replace(new RegExp(wrong, 'gi'), correct);
            break;
          }
        }
      }
      
      // Otomatik karakter düzeltme - yaygın hatalar
      let corrected = word;
      const isCapitalized = word[0] === word[0].toUpperCase();
      
      // Yaygın Türkçe kelimelerin yazım hatalarını düzelt
      if (lowerWord.startsWith('kapi')) {
        corrected = isCapitalized ? 'Kapı' : 'kapı';
        if (lowerWord.length > 4) {
          corrected += word.slice(4);
        }
      } else if (lowerWord.startsWith('yuksek')) {
        corrected = isCapitalized ? 'Yüksek' : 'yüksek';
        const suffix = lowerWord.slice(6);
        // Suffix'teki hataları düzelt
        let fixedSuffix = suffix;
        if (fixedSuffix.includes('ligi')) fixedSuffix = fixedSuffix.replace('ligi', 'liği');
        if (fixedSuffix.includes('lik')) fixedSuffix = fixedSuffix.replace('lik', 'lik');
        corrected += fixedSuffix;
      } else if (lowerWord.startsWith('genis')) {
        corrected = isCapitalized ? 'Geniş' : 'geniş';
        const suffix = lowerWord.slice(5);
        let fixedSuffix = suffix;
        if (fixedSuffix.includes('ligi')) fixedSuffix = fixedSuffix.replace('ligi', 'liği');
        if (fixedSuffix.includes('lik')) fixedSuffix = fixedSuffix.replace('lik', 'lik');
        corrected += fixedSuffix;
      } else if (lowerWord.startsWith('derin')) {
        corrected = isCapitalized ? 'Derin' : 'derin';
        const suffix = lowerWord.slice(5);
        let fixedSuffix = suffix;
        if (fixedSuffix.includes('ligi')) fixedSuffix = fixedSuffix.replace('ligi', 'liği');
        if (fixedSuffix.includes('lik')) fixedSuffix = fixedSuffix.replace('lik', 'lik');
        corrected += fixedSuffix;
      } else if (lowerWord === 'islem' || lowerWord.startsWith('islem ')) {
        corrected = isCapitalized ? 'İşlem' : 'işlem';
        if (lowerWord.length > 5) {
          corrected += word.slice(5);
        }
      } else if (lowerWord === 'tur' || lowerWord === 'turu') {
        corrected = lowerWord === 'tur' 
          ? (isCapitalized ? 'Tür' : 'tür')
          : (isCapitalized ? 'Türü' : 'türü');
      } else if (lowerWord.startsWith('celik')) {
        corrected = isCapitalized ? 'Çelik' : 'çelik';
        if (lowerWord.length > 5) {
          corrected += word.slice(5);
        }
      }
      
      return corrected;
    });
    
    fixedText = correctedWords.join(' ');
    
    return fixedText;
  }

  /**
   * Çoklu çeviri servisi desteği ile çeviri yap
   * Öncelik sırası: Google Translate > DeepL > Azure Translator > LibreTranslate > MyMemory
   */
  async translate(
    text: string,
    targetLang: string,
    sourceLang: string = "tr"
  ): Promise<string> {
    // Önce yazım hatası düzelt
    const fixedText = sourceLang === "tr" ? this.fixSpellingErrors(text) : text;
    
    // Cache kontrolü (düzeltilmiş metinle)
    const cacheKey = `${sourceLang}-${targetLang}-${fixedText}`;
    if (this.translationCache.has(cacheKey)) {
      return this.translationCache.get(cacheKey)!;
    }

    // Öncelik sırasına göre çeviri servislerini dene
    // İlk önce ücretsiz ve çalışan servisleri dene
    // Düzeltilmiş metni kullan
    const services = [
      { name: "MyMemory Public", fn: () => this.translateWithMyMemoryPublic(fixedText, targetLang, sourceLang) }, // İlk önce ücretsiz olanı dene
      { name: "MyMemory", fn: () => this.translateWithMyMemory(fixedText, targetLang, sourceLang) },
      { name: "Google Translate", fn: () => this.translateWithGoogle(fixedText, targetLang, sourceLang) },
      { name: "DeepL", fn: () => this.translateWithDeepL(fixedText, targetLang, sourceLang) },
      { name: "Azure Translator", fn: () => this.translateWithAzure(fixedText, targetLang, sourceLang) },
      { name: "LibreTranslate", fn: () => this.translateWithLibreTranslate(fixedText, targetLang, sourceLang) },
    ];

    for (const service of services) {
      try {
        console.log(`🔄 ${service.name} deneniyor: "${fixedText.substring(0, 50)}..." (${sourceLang} → ${targetLang})`);
        const result = await service.fn();
        if (result && result !== fixedText && result.trim().length > 0) {
          // Türkçe karakter kontrolü - eğer hedef dil Türkçe değilse
          // Sadece çeviri %50'den fazla Türkçe karakter içeriyorsa geçersiz say
          if (targetLang !== "tr") {
            const turkishCharCount = (result.match(/[çğıöşüÇĞIİÖŞÜ]/g) || []).length;
            const totalCharCount = result.length;
            const turkishCharRatio = totalCharCount > 0 ? turkishCharCount / totalCharCount : 0;
            
            // Eğer %50'den fazla Türkçe karakter varsa geçersiz
            if (turkishCharRatio > 0.5) {
              console.warn(`⚠️ ${service.name} geçersiz çeviri döndürdü (çok fazla Türkçe karakter: ${(turkishCharRatio * 100).toFixed(0)}%): "${result.substring(0, 50)}..."`);
            continue;
            }
            // Az miktarda Türkçe karakter varsa kabul et (örn: "Ölçü" gibi kelimeler)
          }
          this.translationCache.set(cacheKey, result);
          console.log(`✅ ${service.name} başarılı: "${text.substring(0, 50)}..." → "${result.substring(0, 50)}..."`);
          return result;
        } else if (result === text) {
          console.warn(`⚠️ ${service.name} aynı metni döndürdü: "${text.substring(0, 50)}..."`);
        } else if (!result) {
          console.warn(`⚠️ ${service.name} null döndürdü`);
        }
      } catch (error) {
        console.warn(`❌ ${service.name} hatası:`, error);
        continue;
      }
    }

    // Hiçbir servis çalışmadıysa, basit bir dictionary-based çeviri dene
    const simpleTranslation = this.getSimpleTranslation(fixedText, targetLang, sourceLang);
    if (simpleTranslation && simpleTranslation !== fixedText) {
      console.log(`✅ Basit çeviri sözlüğü başarılı: "${fixedText.substring(0, 50)}..." → "${simpleTranslation.substring(0, 50)}..."`);
      this.translationCache.set(cacheKey, simpleTranslation);
      return simpleTranslation;
    }

    // Son çare: Eğer dictionary de bulamadıysa, en azından kelime kelime çevirmeyi dene
    // Bu garanti bir çeviri sağlar (mükemmel olmasa bile)
    const fallbackTranslation = this.getFallbackTranslation(fixedText, targetLang, sourceLang);
    if (fallbackTranslation && fallbackTranslation !== fixedText) {
      console.log(`⚠️ Fallback çeviri kullanıldı: "${fixedText.substring(0, 50)}..." → "${fallbackTranslation.substring(0, 50)}..."`);
      this.translationCache.set(cacheKey, fallbackTranslation);
      return fallbackTranslation;
    }

    // Son çare: Mock çeviri kullan (HER ZAMAN bir şey döndür)
    const mockTranslation = this.getMockTranslation(fixedText, targetLang);
    if (mockTranslation && mockTranslation !== fixedText) {
      console.warn(`⚠️ TÜM ÇEVİRİ SERVİSLERİ BAŞARISIZ! Mock çeviri kullanılıyor: "${text.substring(0, 50)}..." → "${mockTranslation.substring(0, 50)}..."`);
      this.translationCache.set(cacheKey, mockTranslation);
      return mockTranslation;
    }
    
    // En son çare: Prefix ekle (hiçbir şey çalışmazsa)
    const finalTranslation = targetLang === "en" ? `[EN] ${text}` : targetLang === "fr" ? `[FR] ${text}` : text;
    console.warn(`⚠️ ÇEVİRİ YAPILAMADI! Prefix eklendi: "${text.substring(0, 50)}..." → "${finalTranslation.substring(0, 50)}..."`);
    this.translationCache.set(cacheKey, finalTranslation);
    return finalTranslation;
  }

  /**
   * Google Translate API
   */
  private async translateWithGoogle(
    text: string,
    targetLang: string,
    sourceLang: string
  ): Promise<string | null> {
    if (!env.GOOGLE_TRANSLATE_API_KEY) {
      return null;
    }

    try {
      const response = await fetch(
        `https://translation.googleapis.com/language/translate/v2?key=${env.GOOGLE_TRANSLATE_API_KEY}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            q: text,
            source: sourceLang,
            target: targetLang,
            format: "text",
          }),
        }
      );

      if (response.ok) {
        const data = await response.json();
        return data.data?.translations?.[0]?.translatedText || null;
      }
    } catch (error) {
      console.warn("Google Translate API hatası:", error);
    }

    return null;
  }

  /**
   * DeepL API
   */
  private async translateWithDeepL(
    text: string,
    targetLang: string,
    sourceLang: string
  ): Promise<string | null> {
    if (!env.DEEPL_API_KEY) {
      return null;
    }

    try {
      // DeepL dil kodlarını dönüştür
      const deeplSourceLang = this.toDeepLLangCode(sourceLang);
      const deeplTargetLang = this.toDeepLLangCode(targetLang);

      if (!deeplSourceLang || !deeplTargetLang) {
        return null;
      }

      const response = await fetch("https://api-free.deepl.com/v2/translate", {
        method: "POST",
        headers: {
          "Authorization": `DeepL-Auth-Key ${env.DEEPL_API_KEY}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          text: text,
          source_lang: deeplSourceLang,
          target_lang: deeplTargetLang,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        return data.translations?.[0]?.text || null;
      }
    } catch (error) {
      console.warn("DeepL API hatası:", error);
    }

    return null;
  }

  /**
   * Azure Translator API
   */
  private async translateWithAzure(
    text: string,
    targetLang: string,
    sourceLang: string
  ): Promise<string | null> {
    if (!env.AZURE_TRANSLATOR_KEY || !env.AZURE_TRANSLATOR_REGION) {
      return null;
    }

    try {
      const response = await fetch(
        `https://api.cognitive.microsofttranslator.com/translate?api-version=3.0&from=${sourceLang}&to=${targetLang}`,
        {
          method: "POST",
          headers: {
            "Ocp-Apim-Subscription-Key": env.AZURE_TRANSLATOR_KEY,
            "Ocp-Apim-Subscription-Region": env.AZURE_TRANSLATOR_REGION,
            "Content-Type": "application/json",
          },
          body: JSON.stringify([{ text }]),
        }
      );

      if (response.ok) {
        const data = await response.json();
        return data[0]?.translations?.[0]?.text || null;
      }
    } catch (error) {
      console.warn("Azure Translator API hatası:", error);
    }

    return null;
  }

  /**
   * LibreTranslate (Ücretsiz, açık kaynak)
   */
  private async translateWithLibreTranslate(
    text: string,
    targetLang: string,
    sourceLang: string
  ): Promise<string | null> {
    // Ücretsiz public LibreTranslate API
    const libreTranslateUrl = env.LIBRETRANSLATE_URL || "https://libretranslate.de/translate";

    try {
      const response = await fetch(libreTranslateUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          q: text,
          source: sourceLang,
          target: targetLang,
          format: "text",
        }),
      });

      if (response.ok) {
        const data = await response.json();
        return data.translatedText || null;
      }
    } catch (error) {
      console.warn("LibreTranslate API hatası:", error);
    }

    return null;
  }

  /**
   * MyMemory Translation API (Ücretsiz, limitli)
   */
  private async translateWithMyMemory(
    text: string,
    targetLang: string,
    sourceLang: string
  ): Promise<string | null> {
    if ((env as any).MYMEMORY_API_KEY) {
      try {
        // MyMemory API URL (API key ile)
        const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${sourceLang}|${targetLang}&de=${(env as any).MYMEMORY_API_KEY}`;

        const response = await fetch(url);

        if (response.ok) {
          const data = await response.json();
          if (data.responseStatus === 200 && data.responseData?.translatedText) {
            return data.responseData.translatedText;
          }
        }
      } catch (error) {
        console.warn("MyMemory API hatası:", error);
      }
    }

    return null;
  }

  /**
   * MyMemory Public API (API key olmadan, ücretsiz)
   */
  private async translateWithMyMemoryPublic(
    text: string,
    targetLang: string,
    sourceLang: string
  ): Promise<string | null> {
    try {
      // MyMemory Public API URL (API key olmadan)
      const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${sourceLang}|${targetLang}`;

      const response = await fetch(url, {
        headers: {
          "User-Agent": "Mozilla/5.0",
        },
      });

      if (response.ok) {
        const data = await response.json();
        if (data.responseStatus === 200 && data.responseData?.translatedText) {
          const translated = data.responseData.translatedText;
          // Bazen MyMemory "MYMEMORY FOUND X TRANSLATIONS" gibi mesajlar döndürüyor, kontrol et
          if (translated && !translated.includes("MYMEMORY") && translated !== text) {
            return translated;
          }
        }
      }
    } catch (error) {
      console.warn("MyMemory Public API hatası:", error);
    }

    return null;
  }

  /**
   * Basit çeviri sözlüğü (acil durum için)
   */
  /**
   * Public method to get simple translation from dictionary
   */
  getSimpleTranslation(text: string, targetLang: string, sourceLang: string): string | null {
    // Trim yap ve boşlukları normalize et
    const normalizedText = text.trim();
    
    // Yaygın Türkçe kelimeler ve çevirileri - GENİŞLETİLMİŞ
    const dictionary: Record<string, Record<string, string>> = {
      en: {
        "Apartman Temizliği": "Apartment Cleaning",
        "Ev Temizliği": "House Cleaning",
        "Çöp Taşıma": "Garbage Collection",
        "Temizlik": "Cleaning",
        "Nakliyat": "Moving",
        "Asansörlü Nakliyat": "Elevator Moving",
        "Tadilat": "Renovation",
        "Tamirat": "Repair",
        "Özel Ders": "Private Lessons",
        "Organizasyon": "Organization",
        "İş İlanları": "Job Listings",
        "Lastikçi": "Tire Shop",
        "ÜYE": "MEMBER",
        "Check My Offers Section for Contact Information": "Check My Offers Section for Contact Information",
        "Saat Dilimi": "Time Zone",
        "saat dilimi": "time zone",
        "Dilimi": "Zone",
        "dilimi": "zone",
        // Form alanları - yazım hataları ve eksik çeviriler
        "Seviye": "Level",
        "SHouseiye": "Level",
        "Yas": "Age",
        "Yas Grubu": "Age Group",
        "Yas Group": "Age Group",
        "Sıklığı": "Frequency",
        "Lesson Sıklığı": "Lesson Frequency",
        "Ders Sıklığı": "Lesson Frequency",
        "Suresi": "Duration",
        "Seans": "Session",
        "Seans Suresi": "Session Duration",
        "Session Suresi": "Session Duration",
        "Lokasyonu": "Location",
        "Lesson Lokasyonu": "Lesson Location",
        "Ders Lokasyonu": "Lesson Location",
        "Odak": "Focus",
        "Odak Alanı": "Focus Area",
        "Fieldı": "Field",
        "Odak Fieldı": "Focus Field",
        "Focus Field": "Focus Field",
        "Sinav": "Exam",
        "Sınav": "Exam",
        "Hedefi": "Goal",
        "Sinav Hedefi": "Exam Goal",
        "Sınav Hedefi": "Exam Goal",
        "Sinav Goal": "Exam Goal",
        "Haftada": "Per Week",
        "Haftada 1": "Once a Week",
        "Haftada 2": "Twice a Week",
        "Yogun": "Intensive",
        "Program": "Program",
        "Yogun Program": "Intensive Program",
        "One Time": "One Time",
        "dk": "min",
        "45 dk": "45 min",
        "60 dk": "60 min",
        "90 dk": "90 min",
        "120 dk": "120 min",
        "Öğrenci": "Student",
        "Housei": "Home",
        "Öğrenci Housei": "Student's Home",
        "Student House": "Student's Home",
        "Egitmen": "Instructor",
        "Eğitmen": "Instructor",
        "Adresi": "Address",
        "Egitmen Adresi": "Instructor's Address",
        "Eğitmen Address": "Instructor's Address",
        "Kurs": "Course",
        "Merkezi": "Center",
        "Kurs Merkezi": "Course Center",
        "Course Center": "Course Center",
        "Uygun": "Suitable",
        "Ortak": "Meeting",
        "Nokta": "Point",
        "Uygun Ortak Nokta": "Suitable Meeting Point",
        "Suitable Meeting Point": "Suitable Meeting Point",
        "Konusma": "Speaking",
        "Konuşma": "Speaking",
        "Dinleme": "Listening",
        "Yazma": "Writing",
        "Gramer": "Grammar",
        "Sinav Hazirlik": "Exam Preparation",
        "Sınav Hazırlık": "Exam Preparation",
        "Baslangic": "Beginner",
        "Başlangıç": "Beginner",
        "Medium": "Intermediate",
        "Orta": "Intermediate",
        "Mediumlleri": "Intermediate",
        "İleri": "Advanced",
        "Hazirlik": "Preparation",
        "Hazırlık": "Preparation",
        "NOOSYMIELTS": "OSYM / IELTS",
        "OSYMIELTS": "OSYM / IELTS",
        "TOEFL": "TOEFL",
        "Goethe": "Goethe",
        "DELF": "DELF",
        "Other": "Other",
        // Etkinlik ve organizasyon
        "Nişan": "Engagement",
        "Düğün": "Wedding",
        "Mezuniyet": "Graduation",
        "Doğum Günü": "Birthday",
        "Kurumsal": "Corporate",
        "Özel Davet": "Special Invitation",
        "Etkinlik Türü": "Event Type",
        "Etkinlik Tarihi": "Event Date",
        "Katılımcı Sayısı": "Number of Participants",
        "Misafir Sayısı": "Number of Guests",
        "Kişi Sayısı": "Number of People",
        "Mekan Türü": "Venue Type",
        "Mekan Stili": "Venue Style",
        "Tercih Edilen Bölge": "Preferred Area",
        "Bütçe Aralığı": "Budget Range",
        "Talep Edilen Hizmet": "Requested Service",
        "Hizmet İçeriği": "Service Content",
        "Dekorasyon": "Decoration",
        "Catering": "Catering",
        "Müzik": "Music",
        "Sunucu": "Host",
        "Fotoğraf / Video": "Photo / Video",
        "Fotoğraf": "Photo",
        "Video": "Video",
        "Kurulum Tarihi": "Setup Date",
        "Teslim Tarihi": "Delivery Date",
        "Hedef Teslim Tarihi": "Target Delivery Date",
        "Tarih / Saat": "Date / Time",
        // Mekan ve mülk türleri
        "Daire": "Apartment",
        "Müstakil Ev": "Detached House",
        "Müstakil": "Detached House",
        "Ofis": "Office",
        "Dükkan": "Store",
        "Mağaza": "Store",
        "Villa": "Villa",
        "Plaza": "Plaza",
        "Apartman": "Apartment Building",
        "Ticari": "Commercial",
        "Depo": "Warehouse",
        "Restoran": "Restaurant",
        "Site": "Residential Complex",
        "Tesis": "Facility",
        "Sanayi": "Industrial",
        "İşyeri": "Business Place",
        // Reklam ve dağıtım
        "Broşür/Afiş Hazır": "Brochure/Poster Ready",
        "Baskı Hizmeti Talep": "Request Printing Service",
        "Kararsız": "Undecided",
        "Elden": "By Hand",
        "Posta Kutusu": "Mailbox",
        "Mağaza / AVM": "Store / Mall",
        "Etkinlik": "Event",
        "Dağıtım Yöntemi": "Distribution Method",
        "Materyal Temini": "Material Supply",
        // Çalışma saatleri ve vardiyalar
        "Gündüz": "Daytime",
        "Gunduz": "Daytime", // Yazım hatası
        "Gece": "Night",
        "Vardiyalı": "Shift",
        "Esnek": "Flexible",
        "Sabah": "Morning",
        "Öğleden Sonra": "Afternoon",
        "Akşam": "Evening",
        "Hafta Sonu": "Weekend",
        "Hafta İçi": "Weekday",
        "Tam Gün": "Full Day",
        "Yarım Gün": "Half Day",
        "Çalışma Düzeni": "Working Arrangement",
        "Çalışma Saati": "Working Hours",
        // Dijital pazarlama
        "Dijital Kanallar": "Digital Channels",
        "Sosyal Medya": "Social Media",
        "Pazaryeri": "Marketplace",
        "Aylık Bütçe": "Monthly Budget",
        "Analiz Araçları": "Analysis Tools",
        "SEO": "SEO",
        "SEM": "SEM",
        "Google Analytics": "Google Analytics",
        "Data Studio": "Data Studio",
        "Looker": "Looker",
        "Other": "Other",
        // Eğitim ve uzmanlık
        "Uzmanlık Fieldı": "Expertise Field",
        "Uzmanlık": "Expertise",
        "Teknik": "Technical",
        "Satis": "Sales",
        "Satış": "Sales",
        "Management": "Management",
        "Soft Skill": "Soft Skill",
        "Egitim Formati": "Education Format",
        "Eğitim Formatı": "Education Format",
        "Sinif Ici": "In-class",
        "Sınıf İçi": "In-class",
        "Atolye": "Workshop",
        "Atölye": "Workshop",
        "Online": "Online",
        "Hybrid": "Hybrid",
        "Egitim Materyali Saglanacak": "Training Material Will Be Provided",
        "Eğitim Materyali Sağlanacak": "Training Material Will Be Provided",
        "Eğitim Materyali": "Training Material",
        "Materyal": "Material",
        // Destek ve teknik
        "Destek Fieldı": "Support Field",
        "Kablo Cekme": "Cable Pulling",
        "Test & Olcum": "Test & Measurement",
        "Test & Ölçüm": "Test & Measurement",
        "Panolar": "Panels",
        "Montaj": "Assembly",
        "Sertifika Durumu": "Certificate Status",
        "Alindi": "Received",
        "Alındı": "Received",
        "DHouseam Ediyor": "In Progress",
        "Devam Ediyor": "In Progress",
        "Planlaniyor": "Planned",
        "Planlanıyor": "Planned",
        "Kendi El Aletleri": "Own Hand Tools",
        "Kendi El Aletleri Yes": "Own Hand Tools Yes",
        // Proje ve teknoloji
        "Proje Suresi": "Project Duration",
        "Proje Süresi": "Project Duration",
        "1-3 Ay": "1-3 Months",
        "Teknoloji Fieldı": "Technology Field",
        "Teknoloji": "Technology",
        "Mobil": "Mobile",
        "Web": "Web",
        "Backend": "Backend",
        "DHouseOps": "DevOps",
        "Teslim Modeli": "Delivery Model",
        "Sprint Bazli": "Sprint Based",
        "Sprint Bazlı": "Sprint Based",
        "Uzaktan": "Remote",
        // Temizlik formları
        "Alan (m²)": "Area (m²)",
        "Oda Sayısı": "Number of Rooms",
        "Banyo / WC Sayısı": "Number of Bathrooms / WC",
        "Temizlik Detayı": "Cleaning Detail",
        "Genel": "General",
        "Derin Temizlik": "Deep Cleaning",
        "Taşınma Öncesi": "Pre-Move",
        "Taşınma Sonrası": "Post-Move",
        "Dezenfeksiyon": "Disinfection",
        "Tekrar Sıklığı": "Repeat Frequency",
        "Tek Sefer": "One Time",
        "Haftalık": "Weekly",
        "15 Günde 1": "Every 15 Days",
        "Aylık": "Monthly",
        "Tercih Edilen Tarih": "Preferred Date",
        "Özel Notlar": "Special Notes",
        "İnşaat Artıkları Durumu": "Construction Debris Status",
        "Cam Temizliği Dahil": "Window Cleaning Included",
        "Elektrik / Su Erişimi": "Electricity / Water Access",
        "Kısmen": "Partial",
        "Pencere / Kanat Sayısı": "Number of Windows / Panes",
        "Bulunduğu Kat": "Floor Level",
        "Erişim Yöntemi": "Access Method",
        "İçten": "From Inside",
        "Merdiven": "Ladder",
        "İskele": "Scaffolding",
        "Vinç / Sepet": "Crane / Basket",
        "Balkon": "Balcony",
        "Koltuk / Kanepe Sayısı": "Number of Sofas / Couches",
        "Kumaş Türü": "Fabric Type",
        "Kumaş": "Fabric",
        "Deri": "Leather",
        "Süet": "Suede",
        "Kadife": "Velvet",
        "Mikrofiber": "Microfiber",
        "Leke Durumu": "Stain Level",
        "Berjer / Sandalye Dahil": "Armchair / Chair Included",
        "Evde Hizmet İstiyorum": "I Want Service at Home",
        "Halı Sayısı": "Number of Carpets",
        "Halı Türü": "Carpet Type",
        "Makine": "Machine",
        "El Dokuması": "Handwoven",
        "Shaggy": "Shaggy",
        "Yün": "Wool",
        "Ölçü / m²": "Size / m²",
        "Hizmet Şekli": "Service Type",
        "Adresten Alıp Getirme": "Pickup from Address",
        "Yerinde": "On Site",
        "Teslim / Servis Tarihi": "Delivery / Service Date",
        "Yatak Sayısı": "Number of Beds",
        "Yatak Ölçüsü": "Bed Size",
        "Tek": "Single",
        "Çift": "Double",
        "Queen": "Queen",
        "King": "King",
        "Bebek": "Baby",
        "Koku Giderimi İstiyorum": "I Want Odor Removal",
        "Sorun Türü": "Problem Type",
        "Hamamböceği": "Cockroach",
        "Karınca": "Ant",
        "Tahta Kurusu": "Bed Bug",
        "Fare / Kemirgen": "Mouse / Rodent",
        "Evcil Hayvan Var": "Has Pet",
        "Alan (m²)": "Area (m²)",
        "Taş Türü": "Stone Type",
        "Mermer": "Marble",
        "Granit": "Granite",
        "Traverten": "Travertine",
        "İşlem": "Process",
        "Cilalama": "Polishing",
        "Silim": "Grinding",
        "Parlatma": "Shining",
        "Kristalize": "Crystallization",
        "Parlaklık Tercihi": "Shine Preference",
        "Mat": "Matte",
        "Yarı Parlak": "Semi-Gloss",
        "Parlak": "Glossy",
        "Depo Malzemesi": "Tank Material",
        "Beton": "Concrete",
        "Plastik": "Plastic",
        "Metal": "Metal",
        "Cam Fiber": "Fiberglass",
        // Malzeme yazım hataları düzeltilmiş versiyonlar
        "Ahşap": "Wood",
        "ahşap": "Wood",
        "AHŞAP": "Wood",
        "Ahsap": "Wood",
        "ahsap": "Wood",
        "Çelik": "Steel",
        "çelik": "Steel",
        "CELIK": "Steel",
        "Celik": "Steel",
        "celik": "Steel",
        "Alüminyum": "Aluminum",
        "alüminyum": "Aluminum",
        "Aluminyum": "Aluminum",
        "aluminyum": "Aluminum",
        "Paslanmaz": "Stainless Steel",
        "paslanmaz": "Stainless Steel",
        "Paslanmaz": "Stainless Steel",
        "Demir": "Iron",
        "demir": "Iron",
        "Demir": "Iron",
        "Beton": "Concrete",
        "beton": "Concrete",
        "Plastik": "Plastic",
        "plastik": "Plastic",
        "Metal": "Metal",
        "metal": "Metal",
        "Cam": "Glass",
        "cam": "Glass",
        "PVC": "PVC",
        "pvc": "PVC",
        "Depo Hacmi (m³)": "Tank Volume (m³)",
        "Erişim / Çalışma Detayı": "Access / Work Detail",
        "Dezenfeksiyon Talebi": "Disinfection Request",
        "Hizmet İçeriği": "Service Content",
        "Dış Yıkama": "Exterior Wash",
        "İç Detay": "Interior Detail",
        "Motor Temizliği": "Engine Cleaning",
        "Pasta Cila": "Wax Polish",
        "Seramik Koruma": "Ceramic Protection",
        "Araç Türü": "Vehicle Type",
        "Binek": "Passenger Car",
        "SUV": "SUV",
        "Minivan": "Minivan",
        "Motosiklet": "Motorcycle",
        "Hizmet Adresi": "Service Address",
        "Kiralama Süresi": "Rental Duration",
        "1 Gün": "1 Day",
        "3 Gün": "3 Days",
        "1 Hafta": "1 Week",
        "Daha uzun": "Longer",
        "Teslimat Tercihi": "Delivery Preference",
        "Adrese Teslim": "Delivery to Address",
        "Şubeden Teslim": "Pickup from Branch",
        "Kullanım Alanı": "Usage Area",
        "Halı": "Carpet",
        "Koltuk": "Sofa",
        "Araç": "Vehicle",
        "Depozito Bilgisi": "Deposit Information",
        "Başlangıç Tarihi": "Start Date",
        "Ürün Türü": "Product Type",
        "Takım Elbise": "Suit",
        "Gelinlik": "Wedding Dress",
        "Perde": "Curtain",
        "Mont": "Coat",
        "Adet": "Quantity",
        "Leke / Özel Not": "Stain / Special Note",
        "Teslim Tercihi": "Delivery Preference",
        "Şubeye Teslim": "Delivery to Branch",
        "Adresten Alış": "Pickup from Address",
        "Teslim Tarihi": "Delivery Date",
        // Nakliyat formları
        "Taşınma Tarihi": "Moving Date",
        "Çıkış Adresi": "Origin Address",
        "Çıkış Katı": "Origin Floor",
        "Çıkışta Asansör": "Elevator at Origin",
        "Varış Adresi": "Destination Address",
        "Varış Katı": "Destination Floor",
        "Varışta Asansör": "Elevator at Destination",
        "Taşınabilir Asansör": "Portable Elevator",
        "Paketleme Tercihi": "Packing Preference",
        "Ben paketledim": "I Packed",
        "Uzman paketlesin": "Expert Should Pack",
        "Kısmen": "Partial",
        "Büyük Eşyalar": "Large Items",
        "Buzdolabı": "Refrigerator",
        "Çamaşır Makinesi": "Washing Machine",
        "Gardırop": "Wardrobe",
        "Piyano": "Piano",
        "Kaslı Dolap": "Safe Cabinet",
        "Antika": "Antique",
        "Mobilya Montaj": "Furniture Assembly",
        "Depolama": "Storage",
        "Sigorta": "Insurance",
        "Dış Asansör Kiralansın": "External Elevator Rental",
        "Cephe / Balkon Erişimi": "Facade / Balcony Access",
        "Mesafe (km)": "Distance (km)",
        "Ara Nokta Var": "Has Intermediate Stop",
        "Sigorta Talebi": "Insurance Request",
        "Varış Ülkesi": "Destination Country",
        "Gümrük Evrakları Hazır": "Customs Documents Ready",
        "Taşınacak Eşya": "Item to Move",
        "Alım Adresi": "Pickup Address",
        "Teslim Adresi": "Delivery Address",
        "Asansör / Taşıma Detayı": "Elevator / Transport Detail",
        "Her iki yerde asansör var": "Elevator at Both Locations",
        "Sadece çıkışta var": "Only at Origin",
        "Sadece varışta var": "Only at Destination",
        "Asansör yok": "No Elevator",
        "Paketleme Gerekli": "Packing Required",
        "Koli Sayısı": "Number of Boxes",
        "Koli Boyutu": "Box Size",
        "Küçük": "Small",
        "Orta": "Medium",
        "Büyük": "Large",
        "Karışık": "Mixed",
        "Merdiven / Asansör Bilgisi": "Stairs / Elevator Information",
        "Depolama Süresi": "Storage Duration",
        "1 Ay": "1 Month",
        "3 Ay": "3 Months",
        "6 Ay": "6 Months",
        "12 Ay": "12 Months",
        "Belirsiz": "Uncertain",
        "Alan İhtiyacı (m²)": "Space Needed (m²)",
        "İklimlendirme Gerekli": "Climate Control Required",
        "Depoya Erişim Sıklığı": "Storage Access Frequency",
        "Seyrek": "Rare",
        "Ayda 1": "Once a Month",
        "Eşyalar Depoya Taşınsın": "Items Should Be Moved to Storage",
        "Atık Türü": "Waste Type",
        "Mobilya": "Furniture",
        "Beyaz Eşya": "White Goods",
        "İnşaat Atığı": "Construction Waste",
        "Bahçe Atığı": "Garden Waste",
        "Tahmini Hacim (m³)": "Estimated Volume (m³)",
        "Teslim / Bertaraf Noktası": "Delivery / Disposal Point",
        "Söküm Gerekli": "Disassembly Required",
        "Alım Tarihi": "Pickup Date",
        "Yük Türü": "Freight Type",
        "Toplam Ağırlık (kg)": "Total Weight (kg)",
        "Alım Noktası": "Pickup Point",
        "Teslim Noktası": "Delivery Point",
        // Tamir formları
        "Kapı Malzemesi": "Door Material",
        "Ahşap": "Wood",
        "Çelik": "Steel",
        "PVC": "PVC",
        "Cam": "Glass",
        "İşlem Türü": "Operation Type", // Changed from "Problem Type" - more accurate
        "Problem Türü": "Problem Type",
        "Kapı Yüksekliği": "Door Height",
        "Kapı Yüksekliği (cm)": "Door Height (cm)",
        "Kapı Genişliği": "Door Width",
        "Kapı Genişliği (cm)": "Door Width (cm)",
        "Montaj": "Assembly",
        "Tamir": "Repair",
        "Kilit": "Lock",
        "Ayarlama": "Adjustment",
        "Cam": "Glass",
        "Aciliyet": "Urgency",
        "Acil": "Urgent",
        "48 Saat": "48 Hours",
        "Planlanabilir": "Plannable",
        "Ek Notlar": "Additional Notes",
        "Kapı Malzemesi": "Door Material",
        "Kapı Genişliği (cm)": "Door Width (cm)",
        "Kapı Yüksekliği (cm)": "Door Height (cm)",
        "Donanım / Kilit Sağlansın": "Hardware / Lock Should Be Provided",
        "Aciliyet": "Urgency",
        "Acil": "Urgent",
        "48 Saat": "48 Hours",
        "Planlanabilir": "Plannable",
        "Korunacak Alan (m²)": "Area to Protect (m²)",
        "İstenilen Bileşenler": "Desired Components",
        "Alarm Paneli": "Alarm Panel",
        "Kapı Kontağı": "Door Contact",
        "Hareket Sensörü": "Motion Sensor",
        "Kamera": "Camera",
        "Yangın Sensörü": "Fire Sensor",
        "Uzaktan İzleme": "Remote Monitoring",
        "Mevcut Sistem Durumu": "Existing System Status",
        "Güncellenecek": "To Be Updated",
        "Arızalı": "Faulty",
        "Uzaktan İzleme Talebi": "Remote Monitoring Request",
        "Bina Türü": "Building Type",
        "Apartman": "Apartment Building",
        "Durak Sayısı": "Number of Stops",
        "Kapasite (kg)": "Capacity (kg)",
        "Son Bakım Tarihi": "Last Maintenance Date",
        "Sorun Tanımı": "Problem Description",
        "Acil Müdahale Talebi": "Emergency Intervention Request",
        "Montaj Adedi": "Number of Installations",
        "Tavan Yüksekliği (m)": "Ceiling Height (m)",
        "Elektrik Tesisatı Hazır": "Electrical Installation Ready",
        "Merdiven / İskele Uzman Sağlasın": "Expert Should Provide Ladder / Scaffolding",
        "Randevu Zamanı": "Appointment Time",
        "Mobilya Türü": "Furniture Type",
        "Dolap": "Cabinet",
        "Gardrop": "Wardrobe",
        "Raf": "Shelf",
        "Yatak / Baza": "Bed / Base",
        "Modüler": "Modular",
        "Marka / Seri": "Brand / Series",
        "Kurulum Kılavuzu Var": "Has Installation Manual",
        "Ürün Durumu": "Product Status",
        "Yeni Paketli": "New Packaged",
        "Sökülmüş": "Disassembled",
        "Kısmen Paketli": "Partially Packaged",
        "Kurulacağı Oda": "Room to Install",
        "Baza / Yatak Türü": "Base / Bed Type",
        "Karyola": "Bed Frame",
        "Motorlu": "Motorized",
        "Çekmeceli": "With Drawers",
        "Sorun": "Problem",
        "Amortisör": "Shock Absorber",
        "Menteşe": "Hinge",
        "Gıcırtı": "Squeak",
        "Çökme": "Sagging",
        "Kapak": "Cover",
        "Ürün Yaşı (yıl)": "Product Age (years)",
        "Yedek Parça Mevcut": "Spare Parts Available",
        "Marka / Model": "Brand / Model",
        "Sorun Tanımı": "Problem Description",
        "Açılmıyor": "Won't Turn On",
        "Yavaş": "Slow",
        "Donanım Arıza": "Hardware Failure",
        "Veri Kurtarma": "Data Recovery",
        "Temizlik": "Cleaning",
        "Veri Yedeği Alındı": "Data Backup Taken",
        "Acil Servis": "Emergency Service",
        "Ekran": "Screen",
        "Pil": "Battery",
        "Şarj Soketi": "Charging Port",
        "Su Teması": "Water Damage",
        "Yazılım": "Software",
        "Veri Yedeği Alındı": "Data Backup Taken",
        "Hizmet Türü": "Service Type",
        "Router": "Router",
        "Wi-Fi Güçlendirme": "Wi-Fi Amplification",
        "Fiber Çekimi": "Fiber Installation",
        "Motorlu Perde": "Motorized Curtain",
        "Kat / Oda Sayısı": "Floor / Room Count",
        "Tahmini Kablo Uzunluğu (m)": "Estimated Cable Length (m)",
        "Mevcut Ekipmanlar": "Existing Equipment",
        "Randevu Tarihi": "Appointment Date",
        "Tesisat Kapsamı": "Installation Scope",
        "Yeni Çekim": "New Installation",
        "Yenileme": "Renovation",
        "Arıza Giderme": "Troubleshooting",
        "Proje Uygulama": "Project Implementation",
        "Kat Sayısı": "Number of Floors",
        "Talep Edilen Güç (kVA)": "Requested Power (kVA)",
        "Proje / Şema Mevcut": "Project / Plan Available",
        "Sistem Türü": "System Type",
        "Klima": "Air Conditioning",
        "VRF": "VRF",
        "Havalandırma": "Ventilation",
        "Fan-Coil": "Fan-Coil",
        "Hizmet": "Service",
        "Bakım": "Maintenance",
        "Arıza": "Fault",
        "Dengeleme": "Balancing",
        "Periyodik Bakım Talebi": "Periodic Maintenance Request",
        "Otomasyon Kapsamı": "Automation Scope",
        "Aydınlatma": "Lighting",
        "Güvenlik": "Security",
        "Enerji İzleme": "Energy Monitoring",
        "Marka / Platform": "Brand / Platform",
        "Mevcut Sistem Entegrasyonu": "Existing System Integration",
        "Hedef Uygulama Tarihi": "Target Implementation Date",
        "Kısa Devre": "Short Circuit",
        "Sigorta": "Fuse",
        "Priz / Anahtar": "Outlet / Switch",
        "Aydınlatma": "Lighting",
        "Şalter": "Circuit Breaker",
        "Tüm Bina": "Entire Building",
        "Oda": "Room",
        "Dış Alan": "Outdoor Area",
        "Elektrik Kesintisi Var": "Power Outage Exists",
        "24 Saat": "24 Hours",
        "Güvenlik Riski Var": "Security Risk Exists",
        "Sıcak/Soğuk Su": "Hot/Cold Water",
        "Atık Su": "Waste Water",
        "Isıtma": "Heating",
        "Yangın": "Fire",
        "Malzeme Tercihi": "Material Preference",
        "PPRC": "PPRC",
        "PEX": "PEX",
        "Bakır": "Copper",
        "Belirsiz": "Uncertain",
        "Eski Tesisat Sökülsün": "Old Installation Should Be Removed",
        "Boru / Gider Lokasyonu": "Pipe / Drain Location",
        "Ana Hat": "Main Line",
        "Rögar": "Manhole",
        "Tıkanıklık Seviyesi": "Blockage Level",
        "Kısmi": "Partial",
        "Tamamen": "Complete",
        "Sık Tekrarlayan": "Frequently Recurring",
        "Tercih Edilen Yöntem": "Preferred Method",
        "Makine": "Machine",
        "Kimyasal": "Chemical",
        "Kamera": "Camera",
        "Uzman Önerisi": "Expert Recommendation",
        "Kamera ile Kontrol": "Inspection with Camera",
        "Kapı Türü": "Door Type",
        "Durum": "Status",
        "Anahtar İçeride": "Key Inside",
        "Anahtar Kayıp": "Key Lost",
        "Kilidi Değiştir": "Change Lock",
        "Takılı Kaldı": "Stuck",
        "Ulaşılabilir Saat": "Available Hours",
        // Transfer ve nakliyat formları
        "Yükleme / Boşaltma": "Loading / Unloading",
        "Gönderen sağlar": "Sender Provides",
        "Alıcı sağlar": "Receiver Provides",
        "Uzman getirsin": "Expert Should Bring",
        "Teslim Süresi": "Delivery Time",
        "1-2 Gün": "1-2 Days",
        "3-5 Gün": "3-5 Days",
        "Incoterm / Teslim Şekli": "Incoterm / Delivery Method",
        "Taşınacak Araç": "Vehicle to Transport",
        "Otomobil": "Car",
        "Karavan": "RV",
        "Tekne": "Boat",
        "Araç Çalışır Durumda": "Vehicle is Operational",
        "Alım Lokasyonu": "Pickup Location",
        "Teslim Lokasyonu": "Delivery Location",
        "Sorun / Durum": "Problem / Status",
        "Bulunduğu Konum": "Current Location",
        "Götürülecek Lokasyon": "Destination Location",
        "Hemen": "Immediately",
        "Aynı Gün": "Same Day",
        "Yolcu Sayısı": "Number of Passengers",
        "Güzergah / Lokasyonlar": "Route / Locations",
        "Başlangıç Tarih & Saat": "Start Date & Time",
        "Dönüş Servisi Gerekli": "Return Service Required",
        "Araç Sınıfı": "Vehicle Class",
        "Ekonomik": "Economy",
        "Konfor": "Comfort",
        "Lüks": "Luxury",
        "VIP": "VIP",
        "Özel Talepler": "Special Requests",
        "Kullanım Amacı": "Usage Purpose",
        "Teslim Alınacak Adres": "Pickup Address",
        "Teslim Edilecek Adres": "Delivery Address",
        "Şoför Talep Ediyorum": "I Request Driver",
        "Taşıma Kapasitesi (kg)": "Load Capacity (kg)",
        "Gönderi Türü": "Package Type",
        "Evrak": "Document",
        "Küçük Paket": "Small Package",
        "Orta Boy Koli": "Medium Box",
        "Büyük Koli": "Large Box",
        "Özel / Hassas": "Special / Fragile",
        "Boyut / Ağırlık": "Size / Weight",
        "Zarf": "Envelope",
        "5 kg'a kadar": "Up to 5 kg",
        "15 kg'a kadar": "Up to 15 kg",
        "30 kg'a kadar": "Up to 30 kg",
        "Daha Ağır": "Heavier",
        "Teslim Adresi": "Delivery Address",
        "Alım Zamanı": "Pickup Time",
        "Teslim Aciliyeti": "Delivery Urgency",
        "Ertesi Gün": "Next Day",
        "Planlı": "Planned",
        "Evrak/İmza Geri Dönsün": "Document/Signature Should Return",
        "Transfer Türü": "Transfer Type",
        "Havaalanı": "Airport",
        "Şehir İçi": "Within City",
        "Uzun Mesafe": "Long Distance",
        "Araç Tercihi": "Vehicle Preference",
        "Sedan": "Sedan",
        "Minivan": "Minivan",
        "Limuzin": "Limousine",
        "Alım Adresi / Terminal": "Pickup Address / Terminal",
        "Alım Tarih & Saat": "Pickup Date & Time",
        "Ek Hizmetler": "Additional Services",
        "Karşılama Panosu": "Welcome Board",
        "İçecek": "Beverage",
        "Wifi": "WiFi",
        "Geniş Bagaj": "Large Trunk",
        "Hasta Durumu": "Patient Condition",
        "Yatarak": "Bedridden",
        "Ayakta": "Ambulatory",
        "Tekerlekli Sandalye": "Wheelchair",
        "Yoğun Bakım": "Intensive Care",
        "Tıbbi Destek": "Medical Support",
        "Paramedik": "Paramedic",
        "Hemşire": "Nurse",
        "Doktor": "Doctor",
        "Oksijen": "Oxygen",
        "Monitor": "Monitor",
        "Alım Noktası": "Pickup Point",
        "Teslim Noktası": "Delivery Point",
        "Ekipman İhtiyacı": "Equipment Need",
        "Sedye": "Stretcher",
        "Lift": "Lift",
        "Transfer Tarih & Saat": "Transfer Date & Time",
        "Pet Türü": "Pet Type",
        "Köpek": "Dog",
        "Kedi": "Cat",
        "Kuş": "Bird",
        "Küçük Irk": "Small Breed",
        "Egzotik": "Exotic",
        "Pet Sayısı": "Number of Pets",
        "Yürüyüş / Gezdirme Dahil": "Walking / Exercise Included",
        "Kafes / Taşıma Kutusu": "Cage / Transport Box",
        "Ben Sağlıyorum": "I Provide",
        "Uzman Sağlasın": "Expert Should Provide",
        "Gerek Yok": "Not Needed",
        "Özel Gereksinimler": "Special Requirements",
        "Hizmet Tarihi": "Service Date",
        "Tutar": "Amount",
        "Para Birimi": "Currency",
        "Gönderici Ülke": "Sender Country",
        "Alıcı Ülke": "Receiver Country",
        "Teslim Yöntemi": "Delivery Method",
        "Banka Havalesi": "Bank Transfer",
        "Nakit Teslim": "Cash Delivery",
        "Mobil Cüzdan": "Mobile Wallet",
        "Kapıda Teslim": "Door Delivery",
        "Transfer Amacı": "Transfer Purpose",
        "Bireysel": "Individual",
        "Aile Desteği": "Family Support",
        "Ticari": "Commercial",
        "Eğitim": "Education",
        "Sağlık": "Health",
        "Standart": "Standard",
        "Hızlı": "Fast",
        // Tamir formları (devam)
        "Kurulum Alanı": "Installation Area",
        "Çatı": "Roof",
        "Bahçe": "Garden",
        "Duvar": "Wall",
        "Çanak İşlemi": "Dish Operation",
        "Yeni Kurulum": "New Installation",
        "Yön Ayarı": "Direction Adjustment",
        "Taşıma": "Moving",
        "Kablo Uzunluğu (m)": "Cable Length (m)",
        "Bağlanacak Cihaz Sayısı": "Number of Devices to Connect",
        "Tezgah Malzemesi": "Counter Material",
        "Kuvars": "Quartz",
        "Seramik": "Ceramic",
        "Ankastre Modeli / Ölçü": "Built-in Model / Size",
        "Mevcut Açıklık (cm)": "Current Opening (cm)",
        "Montaj da Yapılsın": "Installation Should Also Be Done",
        "Kesim Sonrası Temizlik": "Post-Cut Cleaning",
        "Hizmet": "Service",
        "Kurulum": "Installation",
        "Askı Montajı": "Wall Mount",
        "Kablo Gizleme": "Cable Hiding",
        "Ekran Boyutu (inç)": "Screen Size (inches)",
        "Duvar Türü": "Wall Type",
        "Tuğla": "Brick",
        "Alçıpan": "Drywall",
        "Askı Aparatı Mevcut": "Mount Bracket Available",
        "Bağlanacak Cihazlar": "Devices to Connect",
        "Depolama Türü": "Storage Type",
        "HDD": "HDD",
        "SSD": "SSD",
        "RAID": "RAID",
        "Arıza Tipi": "Failure Type",
        "Silme": "Deletion",
        "Biçimlendirme": "Formatting",
        "Mekanik": "Mechanical",
        "Elektriksel": "Electrical",
        "Su Hasarı": "Water Damage",
        "Kapasite (GB)": "Capacity (GB)",
        "Rapor / Teslim Tutanağı": "Report / Delivery Receipt",
        "Acil İş": "Urgent Job",
        "Ürün Türü": "Product Type",
        "Stor Perde": "Roller Blind",
        "Panjur": "Shutter",
        "Pergola": "Pergola",
        "Genişlik (cm)": "Width (cm)",
        "Yükseklik (cm)": "Height (cm)",
        "Motor Markası": "Motor Brand",
        "Kontrol Sistemi": "Control System",
        "Anahtar": "Switch",
        "Uzaktan Kumanda": "Remote Control",
        "Akıllı Ev": "Smart Home",
        "Motor Değişimi Gerekli": "Motor Replacement Required",
        "Lastik Ölçüsü": "Tire Size",
        "Hizmet Kapsamı": "Service Scope",
        "Değişim": "Replacement",
        "Balans": "Balance",
        "Rot Ayarı": "Alignment",
        "Depolama": "Storage",
        "Lastiği Kim Sağlayacak": "Who Will Provide Tire",
        "Ben Temin Ederim": "I Will Provide",
        "Servis Sağlasın": "Service Should Provide",
        "Balata Türü": "Brake Pad Type",
        "Ön": "Front",
        "Arka": "Rear",
        "Disk": "Disk",
        "Kampana": "Drum",
        "Belirtiler": "Symptoms",
        "Ses": "Sound",
        "Titreşim": "Vibration",
        "Fren Mesafesi Uzadı": "Braking Distance Increased",
        "Uyarı Lambası": "Warning Light",
        "Yedek Parça Temini": "Spare Parts Supply",
        "Ben Sağlarım": "I Provide",
        "Servis Sağlasın": "Service Should Provide",
        "Motor Türü": "Motor Type",
        "Benzin": "Gasoline",
        "Dizel": "Diesel",
        "Hybrid": "Hybrid",
        "Kilometre": "Kilometers",
        "Tercih Edilen Yağ": "Preferred Oil",
        "Filtre Değişimi Gerekli": "Filter Change Required",
        "Hizmet İçeriği": "Service Content",
        "Hatchback": "Hatchback",
        "Hizmet Konumu": "Service Location",
        "Serviste": "At Service",
        "Yerinde": "On Site",
        "Döşeme Malzemesi": "Upholstery Material",
        "Alcantara": "Alcantara",
        "Kirlilik Durumu": "Dirt Level",
        "Hafif": "Light",
        "Çocuk Koltuğu Temizlensin": "Child Seat Should Be Cleaned",
        "Hasar Alanı": "Damage Area",
        "İşlem Türü": "Process Type",
        "Kaporta": "Bodywork",
        "Lokal Boya": "Local Paint",
        "Tam Boya": "Full Paint",
        "Göçük Düzeltme": "Dent Repair",
        "Renk Kodu": "Color Code",
        "Fotoğraf Paylaşacağım": "I Will Share Photos",
        "Hizmet Türü": "Service Type",
        "Cam Filmi": "Window Film",
        "Folyo Kaplama": "Foil Coating",
        "PPF": "PPF",
        "Kısmi Kaplama": "Partial Coating",
        "Kaplama Alanı": "Coating Area",
        "Tüm Araç": "Entire Vehicle",
        "Ön Cam": "Windshield",
        "Yan Camlar": "Side Windows",
        "Kaput": "Hood",
        "Tampon": "Bumper",
        "Karartma / Kalınlık": "Tinting / Thickness",
        "%50": "50%",
        "%35": "35%",
        "%20": "20%",
        "%5": "5%",
        "Uygulama Yüzeyi": "Application Surface",
        "Dış Boya": "Exterior Paint",
        "Plastik": "Plastic",
        "Jant": "Wheel",
        "İç Trim": "Interior Trim",
        "Koruma Süresi": "Protection Duration",
        "1 Yıl": "1 Year",
        "2 Yıl": "2 Years",
        "3+ Yıl": "3+ Years",
        "Periyodik Bakım İstiyorum": "I Want Periodic Maintenance",
        "Periyodik Bakım Talebi": "Periodic Maintenance Request",
        "Belirsiz": "Uncertain",
        // Ek form alanları
        "Mekan Türü": "Venue Type",
        "Alan (m²)": "Area (m²)",
        "Oda Sayısı": "Number of Rooms",
        "Banyo / WC Sayısı": "Number of Bathrooms / WC",
        "Temizlik Detayı": "Cleaning Detail",
        "Tekrar Sıklığı": "Repeat Frequency",
        "Tercih Edilen Tarih": "Preferred Date",
        "Özel Notlar": "Special Notes",
        "İnşaat Artıkları Durumu": "Construction Debris Status",
        "Cam Temizliği Dahil": "Window Cleaning Included",
        "Elektrik / Su Erişimi": "Electricity / Water Access",
        "Pencere / Kanat Sayısı": "Number of Windows / Panels",
        "Bulunduğu Kat": "Floor Level",
        "Erişim Yöntemi": "Access Method",
        "Koltuk / Kanepe Sayısı": "Number of Sofas / Couches",
        "Kumaş Türü": "Fabric Type",
        "Leke Durumu": "Stain Condition",
        "Berjer / Sandalye Dahil": "Armchair / Chair Included",
        "Evde Hizmet İstiyorum": "I Want Home Service",
        "Halı Sayısı": "Number of Carpets",
        "Halı Türü": "Carpet Type",
        "Ölçü / m²": "Size / m²",
        "Hizmet Şekli": "Service Type",
        "Teslim / Servis Tarihi": "Delivery / Service Date",
        "Yatak Sayısı": "Number of Beds",
        "Yatak Ölçüsü": "Bed Size",
        "Koku Giderimi İstiyorum": "I Want Odor Removal",
        "Sorun Türü": "Problem Type",
        "Yoğunluk": "Intensity",
        "Evcil Hayvan Var": "Has Pet",
        "Taş Türü": "Stone Type",
        "İşlem": "Process",
        "Parlaklık Tercihi": "Shine Preference",
        "Depo Malzemesi": "Tank Material",
        "Depo Hacmi (m³)": "Tank Volume (m³)",
        "Erişim / Çalışma Detayı": "Access / Work Detail",
        "Dezenfeksiyon Talebi": "Disinfection Request",
        "Hizmet İçeriği": "Service Content",
        "Araç Türü": "Vehicle Type",
        "Hizmet Adresi": "Service Address",
        "Kiralama Süresi": "Rental Duration",
        "Teslimat Tercihi": "Delivery Preference",
        "Kullanım Alanı": "Usage Area",
        "Depozito Bilgisi": "Deposit Information",
        "Başlangıç Tarihi": "Start Date",
        "Ürün Türü": "Product Type",
        "Adet": "Quantity",
        "Leke / Özel Not": "Stain / Special Note",
        "Teslim Tercihi": "Delivery Preference",
        "Teslim Tarihi": "Delivery Date",
        "Taşınma Tarihi": "Moving Date",
        "Çıkış Adresi": "Origin Address",
        "Çıkış Katı": "Origin Floor",
        "Çıkışta Asansör": "Elevator at Origin",
        "Varış Adresi": "Destination Address",
        "Varış Katı": "Destination Floor",
        "Varışta Asansör": "Elevator at Destination",
        "Paketleme Tercihi": "Packaging Preference",
        "Büyük Eşyalar": "Large Items",
        "Ek Hizmetler": "Additional Services",
        "Dış Asansör Kiralansın": "External Elevator Should Be Rented",
        "Cephe / Balkon Erişimi": "Facade / Balcony Access",
        "Mesafe (km)": "Distance (km)",
        "Ara Nokta Var": "Has Intermediate Stop",
        "Sigorta Talebi": "Insurance Request",
        "Varış Ülkesi": "Destination Country",
        "Gümrük Evrakları Hazır": "Customs Documents Ready",
        "Taşınacak Eşya": "Item to Move",
        "Alım Adresi": "Pickup Address",
        "Teslim Adresi": "Delivery Address",
        "Asansör / Taşıma Detayı": "Elevator / Transport Detail",
        "Paketleme Gerekli": "Packaging Required",
        "Koli Sayısı": "Number of Boxes",
        "Koli Boyutu": "Box Size",
        "Merdiven / Asansör Bilgisi": "Stairs / Elevator Information",
        "Depolama Süresi": "Storage Duration",
        "Alan İhtiyacı (m²)": "Area Needed (m²)",
        "İklimlendirme Gerekli": "Climate Control Required",
        "Depoya Erişim Sıklığı": "Storage Access Frequency",
        "Eşyalar Depoya Taşınsın": "Items Should Be Moved to Storage",
        "Atık Türü": "Waste Type",
        "Tahmini Hacim (m³)": "Estimated Volume (m³)",
        "Teslim / Bertaraf Noktası": "Delivery / Disposal Point",
        "Söküm Gerekli": "Disassembly Required",
        "Alım Tarihi": "Pickup Date",
        "Yük Türü": "Cargo Type",
        "Toplam Ağırlık (kg)": "Total Weight (kg)",
        "Alım Noktası": "Pickup Point",
        "Teslim Noktası": "Delivery Point",
        "Yükleme / Boşaltma": "Loading / Unloading",
        "Teslim Süresi": "Delivery Time",
        "1-2 Gün": "1-2 Days",
        "3-5 Gün": "3-5 Days",
        "1 Hafta": "1 Week",
        "1 Ay": "1 Month",
        "3 Ay": "3 Months",
        "6 Ay": "6 Months",
        "12 Ay": "12 Months",
        "Küçük": "Small",
        "Orta": "Medium",
        "Büyük": "Large",
        "Karışık": "Mixed",
        "Var": "Yes",
        "Yok": "No",
        "Taşınabilir Asansör": "Portable Elevator",
        "Seyrek": "Rare",
        "Ayda 1": "Once a Month",
        "Haftada 1": "Once a Week",
        "İsteğe Bağlı": "Optional",
        "Mobilya": "Furniture",
        "Beyaz Eşya": "White Goods",
        "İnşaat Atığı": "Construction Waste",
        "Bahçe Atığı": "Garden Waste",
        "Diğer": "Other",
        "Binek": "Passenger Car",
        "SUV": "SUV",
        "Ticari": "Commercial",
        "Performans": "Performance",
        "Randevu Tarihi": "Appointment Date",
        "Kaplama Alanı": "Coating Area",
        "Tüm Araç": "Entire Vehicle",
        "Ön Cam": "Windshield",
        "Yan Camlar": "Side Windows",
        "Kaput": "Hood",
        "Tampon": "Bumper",
        "Karartma / Kalınlık": "Tinting / Thickness",
        "%50": "50%",
        "%35": "35%",
        "%20": "20%",
        "%5": "5%",
        "Tuning Türü": "Tuning Type",
        "Chip Yazılım": "Chip Software",
        "Egzoz": "Exhaust",
        "Süspansiyon": "Suspension",
        "Görsel": "Visual",
        "Motor / Model Detayı": "Engine / Model Detail",
        "Dyno Ölçümü İstiyorum": "I Want Dyno Measurement",
        "İnceleme Kapsamı": "Inspection Scope",
        "Ekspertiz": "Expertise",
        "Dyno": "Dyno",
        "Boyakontrol": "Paint Check",
        "Elektrik": "Electric",
        "Araç Model Yılı": "Vehicle Model Year",
        "Marş": "Starter",
        "Şarj": "Charging",
        "Akü": "Battery",
        "Elektronik Kontrol": "Electronic Control",
        "Uyarı Lambası Var": "Warning Light On",
        "Diagnostik Yapılsın": "Diagnostics Should Be Done",
        "Soğutmuyor": "Not Cooling",
        "Kokuyor": "Smells",
        "Gaz Eksikliği": "Gas Deficiency",
        "Klima Çalışmıyor": "AC Not Working",
        "Gaz Dolumu": "Gas Fill",
        "Polen Filtresi Değişsin": "Pollen Filter Should Be Changed",
        "Sorun Açıklaması": "Problem Description",
        "Gösterge Uyarısı Var": "Indicator Warning On",
        "Çekici Gerekli": "Towing Required",
        "Hizmet": "Service",
        "Pet Taksi": "Pet Taxi",
        "Günlük Bakım": "Daily Care",
        "Veteriner Transfer": "Veterinary Transfer",
        "Pansiyon": "Boarding",
        "Kemirgen": "Rodent",
        // Özel ders formları
        "Seviye": "Level",
        "Başlangıç": "Beginner",
        "Orta": "Intermediate",
        "İleri": "Advanced",
        "Sınav Hazırlık": "Exam Preparation",
        "Yaş Grubu": "Age Group",
        "Ders Sıklığı": "Lesson Frequency",
        "Seans Süresi": "Session Duration",
        "Ders Lokasyonu": "Lesson Location",
        "Öğrenci Evi": "Student's Home",
        "Eğitmen Adresi": "Instructor's Address",
        "Kurs Merkezi": "Course Center",
        "Uygun Ortak Nokta": "Suitable Meeting Point",
        "Tercih Edilen Platform": "Preferred Platform",
        "Zoom": "Zoom",
        "Teams": "Teams",
        "Google Meet": "Google Meet",
        "Skype": "Skype",
        "Odak Alanı": "Focus Area",
        "Konuşma": "Speaking",
        "Dinleme": "Listening",
        "Yazma": "Writing",
        "Gramer": "Grammar",
        "Sınav Hedefi": "Exam Goal",
        "ÖSYM": "ÖSYM",
        "IELTS / TOEFL": "IELTS / TOEFL",
        "Goethe / DELF": "Goethe / DELF",
        "Ezber / Hıfz Hedefi": "Memorization Goal",
        "Sure Ezberi": "Surah Memorization",
        "Tecvid": "Tajweed",
        "Meal": "Translation",
        "Genel Olarak": "Generally",
        "Okuma Seviyesi": "Reading Level",
        "Hiç Bilmiyor": "Doesn't Know",
        "Temel": "Basic",
        "Akıcı": "Fluent",
        "Müfredat": "Curriculum",
        "MEB": "MEB",
        "IB": "IB",
        "AP": "AP",
        "Üniversite": "University",
        "LGS": "LGS",
        "YKS": "YKS",
        "Bursluluk": "Scholarship",
        "Kariyer": "Career",
        "Üniversite Dersleri": "University Courses",
        "Deneyim": "Experience",
        "Hiç Yok": "None",
        "Enstrüman Var": "Has Instrument",
        "Performans Hedefi": "Performance Goal",
        "Hobi": "Hobby",
        "Sınav": "Exam",
        "Konser": "Concert",
        "Okul Destek": "School Support",
        "Ders Kaydı İstiyorum": "I Want Lesson Recording",
        // Organizasyon formları
        "Etkinlik Türü": "Event Type",
        "Etkinlik Tarihi": "Event Date",
        "Katılımcı Sayısı": "Number of Participants",
        "Misafir Sayısı": "Number of Guests",
        "Kişi Sayısı": "Number of People",
        "Mekan Türü": "Venue Type",
        "Mekan Stili": "Venue Style",
        "Tercih Edilen Bölge": "Preferred Area",
        "Bütçe Aralığı": "Budget Range",
        "Talep Edilen Hizmet": "Requested Service",
        "Hizmet İçeriği": "Service Content",
        "Dekorasyon": "Decoration",
        "Catering": "Catering",
        "Müzik": "Music",
        "Sunucu": "Host",
        "Fotoğraf / Video": "Photo / Video",
        "Fotoğraf": "Photo",
        "Video": "Video",
        "Kurulum Tarihi": "Setup Date",
        "Teslim Tarihi": "Delivery Date",
        "Hedef Teslim Tarihi": "Target Delivery Date",
        "Tarih / Saat": "Date / Time",
        // Kullanıcı arayüzünde sık görünen eksik çeviriler
        "İş Detayı": "Work Details",
        "Pozisyon Sayısı": "Number of Positions",
        "Çalışma Şekli": "Employment Type",
        "Deneyim Seviyesi": "Experience Level",
        "Yeni Başlayan": "Newcomer",
        "1-3 Yıl": "1-3 Years",
        "1-3 Yil": "1-3 Years",
        "3-5 Yıl": "3-5 Years",
        "3-5 Yil": "3-5 Years",
        "5+ Yıl": "5+ Years",
        "5+ Yil": "5+ Years",
        "Table Service": "Table Service",
        "Masa Servisi": "Table Service",
        "Sofa Cleaning": "Sofa Cleaning",
        "Kanepe Temizliği": "Sofa Cleaning",
        "Window Cleaning": "Window Cleaning",
        "Pencere Temizliği": "Window Cleaning",
        "Deep Cleaning": "Deep Cleaning",
        "Derin Temizlik": "Deep Cleaning",
        "Pest Control": "Pest Control",
        "Haşere Kontrolü": "Pest Control",
        "Carpet Cleaning": "Carpet Cleaning",
        "Halı Temizliği": "Carpet Cleaning",
        "İlan Notları": "Job Notes",
        "Çalışma Saati": "Working Hours",
        "Çalışma Kapsamı": "Work Scope",
        "Çalışma Türü": "Work Type",
        "Çalışma Alanı": "Work Area",
        "Alan İhtiyacı": "Area Needed",
        "Alan Türü": "Area Type",
        "Alan Genişliği": "Area Width",
        "Mekan Durumu": "Venue Status",
        "Mekan Hazır": "Venue Ready",
        "Mekan Hazır Değil": "Venue Not Ready",
        "Etkinlik Odak": "Activity Focus",
        "Etkinlik Tercihleri": "Activity Preferences",
        "Etkinlik Tarihi / Saat": "Event Date / Time",
        "Etkinlik Açıklaması": "Event Description",
        "Hizmet Aşaması": "Service Stage",
        "Hizmet Sıklığı": "Service Frequency",
        "Hizmet Tarihi": "Service Date",
        "Hizmet Saati": "Service Time",
        "Hizmetler": "Services",
        "Hız": "Speed",
        "Hızlı": "Fast",
        "Hızlı (aynı gün)": "Fast (Same Day)",
        "Hızlı Servis": "Fast Service",
        "Yavaş": "Slow",
        "Orta Hız": "Medium Speed",
        "Acil İş": "Urgent Job",
        "Acil Servis": "Urgent Service",
        "Acil Müdahale Talebi": "Emergency Intervention Request",
        "Acil": "Urgent",
        "Normal": "Normal",
        "Standart": "Standard",
        "Standart (1 gün)": "Standard (1 Day)",
        "Planlı": "Planned",
        "Planlanabilir": "Plannable",
        "Planlanan Yapı": "Planned Structure",
        "Planlanıyor": "Being Planned",
        "Planlama": "Planning",
        "Randevu Zamanı": "Appointment Time",
        "Randevu": "Appointment",
        "Randevu Al": "Book Appointment",
        "Randevu Verme": "Appointment Scheduling",
        "Tarih Seç": "Select Date",
        "Saat Seç": "Select Time",
        "Başlangıç Saati": "Start Time",
        "Bitiş Saati": "End Time",
        "Başlangıç Zamanı": "Start Time",
        "Bitiş Zamanı": "End Time",
        "Başlangıç Tarih & Saat": "Start Date & Time",
        "Bitiş Tarih & Saat": "End Date & Time",
        "Başlangıç Tarihi": "Start Date",
        "Bitiş Tarihi": "End Date",
        "Başlamak İstediğiniz Tarih": "Date You Want to Start",
        "Hedef Başlangıç": "Target Start",
        "Hedef Tamamlanma": "Target Completion",
        "Hedef Tarih": "Target Date",
        "Hedef Uygulama Tarihi": "Target Implementation Date",
        "Kurulum / Teslim Tarihi": "Installation / Delivery Date",
        "Kurulum Tarihi / Saat": "Installation Date / Time",
        "Kurulum": "Installation",
        "Kurulum Alanı": "Installation Area",
        "Kurulum Kılavuzu Var": "Installation Guide Available",
        "Kurulacağı Oda": "Room to Install",
        "Montaj": "Assembly",
        "Montaj Adedi": "Assembly Quantity",
        "Montaj Dahil": "Assembly Included",
        "Montaj Şekli": "Assembly Type",
        "Montaj da Yapılsın": "Assembly Should Also Be Done",
        "Yeni Kurulum": "New Installation",
        "Yenileme": "Renewal",
        "Renovation": "Renovation",
        "Yenileme İhtiyacı": "Renovation Need",
        "Teslim Modeli": "Delivery Model",
        "Teslim Formatı": "Delivery Format",
        "Teslim Tercihi": "Delivery Preference",
        "Teslim Tarihi / Saat": "Delivery Date / Time",
        "Teslim / Kurulum Adresi": "Delivery / Installation Address",
        "Teslim / Kurulum Tarihi": "Delivery / Installation Date",
        "Teslim Adresi": "Delivery Address",
        "Teslim Noktası": "Delivery Point",
        "Teslim Süresi": "Delivery Time",
        "Teslim Aciliyeti": "Delivery Urgency",
        "Teslim Yöntemi": "Delivery Method",
        "Teslimat Tercihi": "Delivery Preference",
        "Adrese Teslim": "Delivery to Address",
        "Şubeden Teslim": "Pickup from Branch",
        "Şubeye Teslim": "Delivery to Branch",
        "Adresten Alış": "Pickup from Address",
        "Kapıda Teslim": "Door Delivery",
        "Ertesi Gün": "Next Day",
        "Hemen": "Immediately",
        "Aynı Gün": "Same Day",
        "Aynı gün": "Same Day",
        "Planlı": "Planned",
        "Evrak/İmza Geri Dönsün": "Document/Signature Should Return",
        "Yükleme / Boşaltma": "Loading / Unloading",
        "Yükleme Boşaltma": "Loading Unloading",
        "Gönderen": "Sender",
        "Gönderen Adı": "Sender Name",
        "Gönderen sağlar": "Sender Provides",
        "Gönderen Ülke": "Sender Country",
        "Gönderici Ülke": "Sender Country",
        "Gönderi Türü": "Package Type",
        "Alıcı": "Receiver",
        "Alıcı Adı": "Receiver Name",
        "Alıcı sağlar": "Receiver Provides",
        "Alıcı Ülke": "Receiver Country",
        "Gönderi Türü": "Package Type",
        "Evrak": "Document",
        "Küçük Paket": "Small Package",
        "Orta Boy Koli": "Medium Box",
        "Büyük Koli": "Large Box",
        "Özel / Hassas": "Special / Fragile",
        "Boyut / Ağırlık": "Size / Weight",
        "Zarf": "Envelope",
        "5 kg'a kadar": "Up to 5 kg",
        "15 kg'a kadar": "Up to 15 kg",
        "30 kg'a kadar": "Up to 30 kg",
        "Daha Ağır": "Heavier",
        "Teslim Adresi": "Delivery Address",
        "Alım Zamanı": "Pickup Time",
        "Alım Tarih & Saat": "Pickup Date & Time",
        "Alım Adresi / Terminal": "Pickup Address / Terminal",
        "Transfer Türü": "Transfer Type",
        "Havaalanı": "Airport",
        "Şehir İçi": "Within City",
        "Uzun Mesafe": "Long Distance",
        "Araç Tercihi": "Vehicle Preference",
        "Sedan": "Sedan",
        "Minivan": "Minivan",
        "Limuzin": "Limousine",
        "Ek Hizmetler": "Additional Services",
        "Karşılama Panosu": "Welcome Board",
        "İçecek": "Beverage",
        "Wifi": "WiFi",
        "Geniş Bagaj": "Large Trunk",
        "Hasta Durumu": "Patient Condition",
        "Yatarak": "Bedridden",
        "Ayakta": "Ambulatory",
        "Tekerlekli Sandalye": "Wheelchair",
        "Yoğun Bakım": "Intensive Care",
        "Tıbbi Destek": "Medical Support",
        "Paramedik": "Paramedic",
        "Hemşire": "Nurse",
        "Doktor": "Doctor",
        "Oksijen": "Oxygen",
        "Monitor": "Monitor",
        "Alım Noktası": "Pickup Point",
        "Teslim Noktası": "Delivery Point",
        "Ekipman İhtiyacı": "Equipment Need",
        "Sedye": "Stretcher",
        "Lift": "Lift",
        "Transfer Tarih & Saat": "Transfer Date & Time",
        "Pet Türü": "Pet Type",
        "Köpek": "Dog",
        "Kedi": "Cat",
        "Kuş": "Bird",
        "Küçük Irk": "Small Breed",
        "Egzotik": "Exotic",
        "Pet Sayısı": "Number of Pets",
        "Yürüyüş / Gezdirme Dahil": "Walking / Exercise Included",
        "Kafes / Taşıma Kutusu": "Cage / Transport Box",
        "Ben Sağlıyorum": "I Provide",
        "Uzman Sağlasın": "Expert Should Provide",
        "Gerek Yok": "Not Needed",
        "Özel Gereksinimler": "Special Requirements",
        "Hizmet Tarihi": "Service Date",
        "Tutar": "Amount",
        "Para Birimi": "Currency",
        "Transfer Amacı": "Transfer Purpose",
        "Bireysel": "Individual",
        "Aile Desteği": "Family Support",
        "Banka Havalesi": "Bank Transfer",
        "Banka Havalesi (SWIFT)": "Bank Transfer (SWIFT)",
        "Nakit Teslim": "Cash Delivery",
        "Mobil Cüzdan": "Mobile Wallet",
        "Kapıda Teslim": "Door Delivery",
        "Standart": "Standard",
        "Hızlı": "Fast",
        "Kurulum Alanı": "Installation Area",
        "Çatı": "Roof",
        "Bahçe": "Garden",
        "Duvar": "Wall",
        "Çanak İşlemi": "Dish Operation",
        "Yön Ayarı": "Direction Adjustment",
        "Taşıma": "Moving",
        "Kablo Uzunluğu (m)": "Cable Length (m)",
        "Bağlanacak Cihaz Sayısı": "Number of Devices to Connect",
        "Tezgah Malzemesi": "Counter Material",
        "Kuvars": "Quartz",
        "Seramik": "Ceramic",
        "Ankastre Modeli / Ölçü": "Built-in Model / Size",
        "Mevcut Açıklık (cm)": "Current Opening (cm)",
        "Kesim Sonrası Temizlik": "Post-Cut Cleaning",
        "Kurulum": "Installation",
        "Askı Montajı": "Wall Mount",
        "Kablo Gizleme": "Cable Hiding",
        "Ekran Boyutu (inç)": "Screen Size (inches)",
        "Duvar Türü": "Wall Type",
        "Tuğla": "Brick",
        "Alçıpan": "Drywall",
        "Askı Aparatı Mevcut": "Mount Bracket Available",
        "Bağlanacak Cihazlar": "Devices to Connect",
        "Depolama Türü": "Storage Type",
        "HDD": "HDD",
        "SSD": "SSD",
        "RAID": "RAID",
        "Arıza Tipi": "Failure Type",
        "Silme": "Deletion",
        "Biçimlendirme": "Formatting",
        "Mekanik": "Mechanical",
        "Elektriksel": "Electrical",
        "Su Hasarı": "Water Damage",
        "Kapasite (GB)": "Capacity (GB)",
        "Rapor / Teslim Tutanağı": "Report / Delivery Receipt",
        "Acil İş": "Urgent Job",
        "Ürün Türü": "Product Type",
        "Stor Perde": "Roller Blind",
        "Panjur": "Shutter",
        "Pergola": "Pergola",
        "Genişlik (cm)": "Width (cm)",
        "Yükseklik (cm)": "Height (cm)",
        "Motor Markası": "Motor Brand",
        "Kontrol Sistemi": "Control System",
        "Anahtar": "Switch",
        "Uzaktan Kumanda": "Remote Control",
        "Akıllı Ev": "Smart Home",
        "Motor Değişimi Gerekli": "Motor Replacement Required",
        "Lastik Ölçüsü": "Tire Size",
        "Hizmet Kapsamı": "Service Scope",
        "Değişim": "Replacement",
        "Balans": "Balance",
        "Rot Ayarı": "Alignment",
        "Depolama": "Storage",
        "Lastiği Kim Sağlayacak": "Who Will Provide Tire",
        "Ben Temin Ederim": "I Will Provide",
        "Servis Sağlasın": "Service Should Provide",
        "Balata Türü": "Brake Pad Type",
        "Ön": "Front",
        "Arka": "Rear",
        "Disk": "Disk",
        "Kampana": "Drum",
        "Belirtiler": "Symptoms",
        "Ses": "Sound",
        "Titreşim": "Vibration",
        "Fren Mesafesi Uzadı": "Braking Distance Increased",
        "Uyarı Lambası": "Warning Light",
        "Yedek Parça Temini": "Spare Parts Supply",
        "Ben Sağlarım": "I Provide",
        "Motor Türü": "Motor Type",
        "Benzin": "Gasoline",
        "Dizel": "Diesel",
        "Hybrid": "Hybrid",
        "Kilometre": "Kilometers",
        "Tercih Edilen Yağ": "Preferred Oil",
        "Filtre Değişimi Gerekli": "Filter Change Required",
        "Hizmet İçeriği": "Service Content",
        "Hatchback": "Hatchback",
        "Hizmet Konumu": "Service Location",
        "Serviste": "At Service",
        "Yerinde": "On Site",
        "Döşeme Malzemesi": "Upholstery Material",
        "Alcantara": "Alcantara",
        "Kirlilik Durumu": "Dirt Level",
        "Hafif": "Light",
        "Çocuk Koltuğu Temizlensin": "Child Seat Should Be Cleaned",
        "Hasar Alanı": "Damage Area",
        "İşlem Türü": "Process Type",
        "Kaporta": "Bodywork",
        "Lokal Boya": "Local Paint",
        "Tam Boya": "Full Paint",
        "Göçük Düzeltme": "Dent Repair",
        "Renk Kodu": "Color Code",
        "Fotoğraf Paylaşacağım": "I Will Share Photos",
        "Hizmet Türü": "Service Type",
        "Cam Filmi": "Window Film",
        "Folyo Kaplama": "Foil Coating",
        "PPF": "PPF",
        "Kısmi Kaplama": "Partial Coating",
        "Kaplama Alanı": "Coating Area",
        "Tüm Araç": "Entire Vehicle",
        "Ön Cam": "Windshield",
        "Yan Camlar": "Side Windows",
        "Kaput": "Hood",
        "Tampon": "Bumper",
        "Karartma / Kalınlık": "Tinting / Thickness",
        "%50": "50%",
        "%35": "35%",
        "%20": "20%",
        "%5": "5%",
        "Uygulama Yüzeyi": "Application Surface",
        "Dış Boya": "Exterior Paint",
        "Plastik": "Plastic",
        "Jant": "Wheel",
        "İç Trim": "Interior Trim",
        "Koruma Süresi": "Protection Duration",
        "1 Yıl": "1 Year",
        "2 Yıl": "2 Years",
        "3+ Yıl": "3+ Years",
        "Periyodik Bakım İstiyorum": "I Want Periodic Maintenance",
        "Periyodik Bakım Talebi": "Periodic Maintenance Request",
        "Belirsiz": "Uncertain",
        // Yaygın ekler (tekrar edenler kaldırıldı - zaten yukarıda var)
        "Temizliği": "Cleaning",
        "Servisi": "Service",
        "Hizmeti": "Service",
      },
      fr: {
        "Apartman Temizliği": "Nettoyage d'appartement",
        "Ev Temizliği": "Nettoyage de maison",
        "Çöp Taşıma": "Collecte des déchets",
        "Temizlik": "Nettoyage",
        "Nakliyat": "Déménagement",
        "Asansörlü Nakliyat": "Déménagement avec ascenseur",
        "Tadilat": "Rénovation",
        "Tamirat": "Réparation",
        "Özel Ders": "Cours particuliers",
        "Organizasyon": "Organisation",
        "İş İlanları": "Offres d'emploi",
        "Lastikçi": "Pneus",
        "ÜYE": "MEMBRE",
        "Check My Offers Section for Contact Information": "Consultez ma section Offres pour les informations de contact",
        // Yaygın ekler (tekrar edenler kaldırıldı - zaten yukarıda var)
        "Temizliği": "Nettoyage",
        "Servisi": "Service",
        "Hizmeti": "Service",
      },
    };

    const langDict = dictionary[targetLang];
    if (!langDict) {
      return null;
    }

    // Tam eşleşme (trim'li)
    if (langDict[normalizedText]) {
      return langDict[normalizedText];
    }

    // Tam eşleşme (orijinal)
    if (langDict[text]) {
      return langDict[text];
    }

    // Kısmi eşleşme (içeriyor mu kontrol et) - daha uzun key'lerden başla
    const sortedEntries = Object.entries(langDict).sort((a, b) => b[0].length - a[0].length);
    for (const [key, value] of sortedEntries) {
      if (normalizedText.includes(key.trim())) {
        const result = normalizedText.replace(key.trim(), value);
        if (result !== normalizedText) {
          return result;
        }
      }
    }

    // Eğer hiçbir eşleşme yoksa, en azından yaygın kelimeleri çevirmeyi dene
    // Türkçe kelimeleri İngilizce/Fransızca'ya çevirmeye çalış
    if (targetLang === "en") {
      // Basit kelime çevirileri
      const wordMap: Record<string, string> = {
        "Ev": "House",
        "Temizlik": "Cleaning",
        "Nakliyat": "Moving",
        "Asansörlü": "Elevator",
        "Lastikçi": "Tire Shop",
        "Tamirat": "Repair",
        "Servisi": "Service",
        "Hizmeti": "Service",
      };
      
      let translated = normalizedText;
      for (const [trWord, enWord] of Object.entries(wordMap)) {
        translated = translated.replace(trWord, enWord);
      }
      
      if (translated !== normalizedText) {
        return translated;
      }
    } else if (targetLang === "fr") {
      // Basit kelime çevirileri
      const wordMap: Record<string, string> = {
        "Ev": "Maison",
        "Temizlik": "Nettoyage",
        "Nakliyat": "Déménagement",
        "Asansörlü": "Avec ascenseur",
        "Lastikçi": "Pneus",
        "Tamirat": "Réparation",
        "Servisi": "Service",
        "Hizmeti": "Service",
      };
      
      let translated = normalizedText;
      for (const [trWord, frWord] of Object.entries(wordMap)) {
        translated = translated.replace(trWord, frWord);
      }
      
      if (translated !== normalizedText) {
        return translated;
      }
    }

    return null;
  }

  /**
   * Fallback çeviri - garanti çalışan basit çeviri
   */
  private getFallbackTranslation(text: string, targetLang: string, sourceLang: string): string | null {
    if (sourceLang !== "tr") return null;
    
    const normalizedText = text.trim();
    
    // Yaygın Türkçe kelime çevirileri
    const enMap: Record<string, string> = {
      "Ev": "House",
      "Temizlik": "Cleaning",
      "Nakliyat": "Moving",
      "Asansörlü": "Elevator",
      "Lastikçi": "Tire Shop",
      "Tamirat": "Repair",
      "Servisi": "Service",
      "Hizmeti": "Service",
      "Apartman": "Apartment",
      "Çöp": "Garbage",
      "Taşıma": "Transport",
      "Özel": "Private",
      "Ders": "Lesson",
      "İş": "Job",
      "İlan": "Listing",
      "İlanları": "Listings",
    };
    
    const frMap: Record<string, string> = {
      "Ev": "Maison",
      "Temizlik": "Nettoyage",
      "Nakliyat": "Déménagement",
      "Asansörlü": "Avec ascenseur",
      "Lastikçi": "Pneus",
      "Tamirat": "Réparation",
      "Servisi": "Service",
      "Hizmeti": "Service",
      "Apartman": "Appartement",
      "Çöp": "Déchets",
      "Taşıma": "Transport",
      "Özel": "Particulier",
      "Ders": "Cours",
      "İş": "Emploi",
      "İlan": "Offre",
      "İlanları": "Offres",
    };
    
    if (targetLang === "en") {
      let translated = normalizedText;
      for (const [trWord, enWord] of Object.entries(enMap)) {
        translated = translated.replace(new RegExp(trWord, "gi"), enWord);
      }
      return translated !== normalizedText ? translated : null;
    } else if (targetLang === "fr") {
      let translated = normalizedText;
      for (const [trWord, frWord] of Object.entries(frMap)) {
        translated = translated.replace(new RegExp(trWord, "gi"), frWord);
      }
      return translated !== normalizedText ? translated : null;
    }

    return null;
  }

  /**
   * Kelime kelime çeviri (garanti çalışan)
   */
  private translateWordByWord(text: string, targetLang: string): string | null {
    if (targetLang === "tr") return null;
    
    const normalizedText = text.trim();
    
    // Yaygın Türkçe kelimeler ve çevirileri (genişletilmiş)
    const wordMap: Record<string, Record<string, string>> = {
      en: {
        "Hizmet": "Service",
        "yönetim": "Management",
        "panel": "Panel",
        "taslak": "Draft",
        "kayıt": "Record",
        "Çeviri": "Translation",
        "Bot": "Bot",
        "Otomatik": "Automatic",
        "botu": "Bot",
        "yönetimi": "Management",
        "Slug": "Slug",
        "ikon": "Icon",
        "yayın": "Publication",
        "durumunu": "Status",
        "yönetin": "Manage",
        "Kategori": "Category",
        "bazlı": "Based",
        "hizmetleri": "Services",
        "düzenleyin": "Edit",
        "ve": "and",
        "ile": "with",
        "için": "for",
        "göre": "according to",
        "düzenle": "Edit",
        "kaydet": "Save",
        "sil": "Delete",
        "ekle": "Add",
        "güncelle": "Update",
        "ara": "Search",
        "filtrele": "Filter",
        "sırala": "Sort",
        "göster": "Show",
        "gizle": "Hide",
        "detay": "Detail",
        "liste": "List",
        "tablo": "Table",
        "form": "Form",
        "ayar": "Setting",
        "ayarlar": "Settings",
        "çıkış": "Exit",
        "giriş": "Login",
        "kayıt_ol": "Register",
        "şifre": "Password",
        "email": "Email",
        "ad": "Name",
        "soyad": "Surname",
        "telefon": "Phone",
        "adres": "Address",
        "şehir": "City",
        "ülke": "Country",
        "tarih": "Date",
        "saat": "Time",
        "tamam": "OK",
        "iptal": "Cancel",
        "onayla": "Confirm",
        "reddet": "Reject",
        "beklemede": "Pending",
        "aktif": "Active",
        "pasif": "Passive",
        "yayında": "Published",
        "silindi": "Deleted",
      },
      fr: {
        "Hizmet": "Service",
        "yönetim": "Gestion",
        "panel": "Panneau",
        "taslak": "Brouillon",
        "kayıt": "Enregistrement",
        "Çeviri": "Traduction",
        "Bot": "Bot",
        "Otomatik": "Automatique",
        "botu": "Bot",
        "yönetimi": "Gestion",
        "Slug": "Slug",
        "ikon": "Icône",
        "yayın": "Publication",
        "durumunu": "Statut",
        "yönetin": "Gérer",
        "Kategori": "Catégorie",
        "bazlı": "Basé",
        "hizmetleri": "Services",
        "düzenleyin": "Modifier",
        "ve": "et",
        "ile": "avec",
        "için": "pour",
        "göre": "selon",
        "düzenle": "Modifier",
        "kaydet": "Enregistrer",
        "sil": "Supprimer",
        "ekle": "Ajouter",
        "güncelle": "Mettre à jour",
        "ara": "Rechercher",
        "filtrele": "Filtrer",
        "sırala": "Trier",
        "göster": "Afficher",
        "gizle": "Masquer",
        "detay": "Détail",
        "liste": "Liste",
        "tablo": "Tableau",
        "form": "Formulaire",
        "ayar": "Paramètre",
        "ayarlar": "Paramètres",
        "çıkış": "Sortir",
        "giriş": "Connexion",
        "kayıt_ol": "Inscription",
        "şifre": "Mot de passe",
        "email": "Email",
        "ad": "Prénom",
        "soyad": "Nom",
        "telefon": "Téléphone",
        "adres": "Adresse",
        "şehir": "Ville",
        "ülke": "Pays",
        "tarih": "Date",
        "saat": "Heure",
        "tamam": "OK",
        "iptal": "Annuler",
        "onayla": "Confirmer",
        "reddet": "Rejeter",
        "beklemede": "En attente",
        "aktif": "Actif",
        "pasif": "Passif",
        "yayında": "Publié",
        "silindi": "Supprimé",
      },
    };
    
    const langMap = wordMap[targetLang];
    if (!langMap) return null;
    
    let translated = normalizedText;
    let changed = false;
    
    // Kelimeleri sırayla çevir (uzun kelimelerden başla)
    const sortedWords = Object.entries(langMap).sort((a, b) => b[0].length - a[0].length);
    
    for (const [trWord, targetWord] of sortedWords) {
      const regex = new RegExp(`\\b${trWord}\\b`, 'gi');
      if (regex.test(translated)) {
        translated = translated.replace(regex, targetWord);
        changed = true;
      }
    }
    
    return changed && translated !== normalizedText ? translated : null;
  }

  /**
   * Mock çeviri - Garantili çeviri (son çare)
   */
  private getMockTranslation(text: string, targetLang: string): string {
    // En azından bir şeyler döndür - boş dönmesin
    if (targetLang === "en") {
      // Genişletilmiş kelime çevirileri
      let result = text;
      const commonWords: Record<string, string> = {
        "Hizmet": "Service",
        "yönetim": "Management",
        "panel": "Panel",
        "taslak": "Draft",
        "kayıt": "Record",
        "Çeviri": "Translation",
        "Bot": "Bot",
        "Otomatik": "Automatic",
        "botu": "Bot",
        "yönetimi": "Management",
        "Kategori": "Category",
        "bazlı": "Based",
        "hizmetleri": "Services",
        "düzenleyin": "Edit",
        "ve": "and",
        "ile": "with",
        "için": "for",
        "Saat Dilimi": "Time Zone",
        "saat dilimi": "time zone",
        "Dilimi": "Zone",
        "dilimi": "zone",
        "Kararsızım": "Undecided",
        "Stil": "Style",
        "Model": "Model",
        "Notları": "Notes",
        "Notlar": "Notes",
        "Tek": "Single",
        "Sefer": "Time",
        "Ek": "Additional",
        "Bilgi": "Information",
        "Detay": "Detail",
        "Detaylar": "Details",
        "Adres": "Address",
        "İl": "Province",
        "Şehir": "City",
        "Tarih": "Date",
        "Saat": "Time",
        "Başlangıç": "Start",
        "Bitiş": "End",
        "Evet": "Yes",
        "Hayır": "No",
        "Var": "Yes",
        "Yok": "No",
        "Seçin": "Select",
        "Seçenek": "Option",
        "Alan": "Field",
        "Zorunlu": "Required",
        "İsteğe": "Optional",
        "Bağlı": "Dependent",
        // Form alanları
        "Seviye": "Level",
        "SHouseiye": "Level", // Yanlış yazılmış versiyon
        "Yas": "Age",
        "Grubu": "Group",
        "Yas Grubu": "Age Group",
        "Yas Group": "Age Group", // Yanlış yazılmış versiyon
        "Sıklığı": "Frequency",
        "Lesson Sıklığı": "Lesson Frequency",
        "Suresi": "Duration",
        "Seans": "Session",
        "Seans Suresi": "Session Duration",
        "Session Suresi": "Session Duration", // Karışık yazım
        "Lokasyonu": "Location",
        "Odak": "Focus",
        "Fieldı": "Field",
        "Odak Fieldı": "Focus Field",
        "Focus Field": "Focus Field", // Tekrar
        "Sinav": "Exam",
        "Hedefi": "Goal",
        "Sinav Hedefi": "Exam Goal",
        "Sinav Goal": "Exam Goal", // Karışık yazım
        "Haftada": "Per Week",
        "Haftada 1": "Once a Week",
        "Haftada 2": "Twice a Week",
        "Yogun": "Intensive",
        "Program": "Program",
        "Yogun Program": "Intensive Program",
        "One Time": "One Time",
        "dk": "min",
        "45 dk": "45 min",
        "60 dk": "60 min",
        "90 dk": "90 min",
        "120 dk": "120 min",
        "Öğrenci": "Student",
        "Housei": "Home",
        "Öğrenci Housei": "Student's Home",
        "Student House": "Student's Home", // Yanlış yazım
        "Egitmen": "Instructor",
        "Adresi": "Address",
        "Egitmen Adresi": "Instructor's Address",
        "Eğitmen Address": "Instructor's Address", // Karışık yazım
        "Kurs": "Course",
        "Merkezi": "Center",
        "Kurs Merkezi": "Course Center",
        "Course Center": "Course Center", // Tekrar
        "Uygun": "Suitable",
        "Ortak": "Meeting",
        "Nokta": "Point",
        "Uygun Ortak Nokta": "Suitable Meeting Point",
        "Suitable Meeting Point": "Suitable Meeting Point", // Tekrar
        "Konusma": "Speaking",
        "Dinleme": "Listening",
        "Yazma": "Writing",
        "Gramer": "Grammar",
        "Sinav Hazirlik": "Exam Preparation",
        "Baslangic": "Beginner",
        "Medium": "Intermediate",
        "Mediumlleri": "Intermediate", // Yanlış yazım
        "Hazirlik": "Preparation",
        "NOOSYMIELTS": "OSYM / IELTS",
        "OSYMIELTS": "OSYM / IELTS",
        "TOEFL": "TOEFL",
        "Goethe": "Goethe",
        "DELF": "DELF",
        "Other": "Other",
        "No": "No",
        "Additional": "Additional",
        "Notes": "Notes",
        "Additional Notes": "Additional Notes",
        // Etkinlik ve organizasyon
        "Nişan": "Engagement",
        "Düğün": "Wedding",
        "Mezuniyet": "Graduation",
        "Doğum Günü": "Birthday",
        "Kurumsal": "Corporate",
        "Özel Davet": "Special Invitation",
        "Etkinlik Türü": "Event Type",
        "Etkinlik Tarihi": "Event Date",
        "Katılımcı Sayısı": "Number of Participants",
        "Misafir Sayısı": "Number of Guests",
        "Kişi Sayısı": "Number of People",
        "Mekan Türü": "Venue Type",
        "Mekan Stili": "Venue Style",
        "Tercih Edilen Bölge": "Preferred Area",
        "Bütçe Aralığı": "Budget Range",
        "Talep Edilen Hizmet": "Requested Service",
        "Hizmet İçeriği": "Service Content",
        "Dekorasyon": "Decoration",
        "Catering": "Catering",
        "Müzik": "Music",
        "Sunucu": "Host",
        "Fotoğraf / Video": "Photo / Video",
        "Fotoğraf": "Photo",
        "Video": "Video",
        "Kurulum Tarihi": "Setup Date",
        "Teslim Tarihi": "Delivery Date",
        "Hedef Teslim Tarihi": "Target Delivery Date",
        "Tarih / Saat": "Date / Time",
        // Mekan ve mülk türleri
        "Daire": "Apartment",
        "Müstakil Ev": "Detached House",
        "Müstakil": "Detached House",
        "Ofis": "Office",
        "Dükkan": "Store",
        "Mağaza": "Store",
        "Villa": "Villa",
        "Plaza": "Plaza",
        "Apartman": "Apartment Building",
        "Ticari": "Commercial",
        "Depo": "Warehouse",
        "Restoran": "Restaurant",
        "Site": "Residential Complex",
        "Tesis": "Facility",
        "Sanayi": "Industrial",
        "İşyeri": "Business Place",
        // Reklam ve dağıtım
        "Broşür/Afiş Hazır": "Brochure/Poster Ready",
        "Baskı Hizmeti Talep": "Request Printing Service",
        "Kararsız": "Undecided",
        "Elden": "By Hand",
        "Posta Kutusu": "Mailbox",
        "Mağaza / AVM": "Store / Mall",
        "Etkinlik": "Event",
        "Dağıtım Yöntemi": "Distribution Method",
        "Materyal Temini": "Material Supply",
        // Çalışma saatleri ve vardiyalar
        "Gündüz": "Daytime",
        "Gunduz": "Daytime", // Yazım hatası
        "Gece": "Night",
        "Vardiyalı": "Shift",
        "Esnek": "Flexible",
        "Sabah": "Morning",
        "Öğleden Sonra": "Afternoon",
        "Akşam": "Evening",
        "Hafta Sonu": "Weekend",
        "Hafta İçi": "Weekday",
        "Tam Gün": "Full Day",
        "Yarım Gün": "Half Day",
        "Çalışma Düzeni": "Working Arrangement",
        "Çalışma Saati": "Working Hours",
        // Dijital pazarlama
        "Dijital Kanallar": "Digital Channels",
        "Sosyal Medya": "Social Media",
        "Pazaryeri": "Marketplace",
        "Aylık Bütçe": "Monthly Budget",
        "Analiz Araçları": "Analysis Tools",
        "SEO": "SEO",
        "SEM": "SEM",
        "Google Analytics": "Google Analytics",
        "Data Studio": "Data Studio",
        "Looker": "Looker",
        // Eğitim ve uzmanlık
        "Uzmanlık Fieldı": "Expertise Field",
        "Uzmanlık": "Expertise",
        "Teknik": "Technical",
        "Satis": "Sales",
        "Satış": "Sales",
        "Management": "Management",
        "Soft Skill": "Soft Skill",
        "Egitim Formati": "Education Format",
        "Eğitim Formatı": "Education Format",
        "Sinif Ici": "In-class",
        "Sınıf İçi": "In-class",
        "Atolye": "Workshop",
        "Atölye": "Workshop",
        "Online": "Online",
        "Hybrid": "Hybrid",
        "Egitim Materyali Saglanacak": "Training Material Will Be Provided",
        "Eğitim Materyali Sağlanacak": "Training Material Will Be Provided",
        "Eğitim Materyali": "Training Material",
        "Materyal": "Material",
        // Destek ve teknik
        "Destek Fieldı": "Support Field",
        "Kablo Cekme": "Cable Pulling",
        "Test & Olcum": "Test & Measurement",
        "Test & Ölçüm": "Test & Measurement",
        "Panolar": "Panels",
        "Montaj": "Assembly",
        "Sertifika Durumu": "Certificate Status",
        "Alindi": "Received",
        "Alındı": "Received",
        "DHouseam Ediyor": "In Progress",
        "Devam Ediyor": "In Progress",
        "Planlaniyor": "Planned",
        "Planlanıyor": "Planned",
        "Kendi El Aletleri": "Own Hand Tools",
        "Kendi El Aletleri Yes": "Own Hand Tools Yes",
        // Proje ve teknoloji
        "Proje Suresi": "Project Duration",
        "Proje Süresi": "Project Duration",
        "1-3 Ay": "1-3 Months",
        "Teknoloji Fieldı": "Technology Field",
        "Teknoloji": "Technology",
        "Mobil": "Mobile",
        "Web": "Web",
        "Backend": "Backend",
        "DHouseOps": "DevOps",
        "Teslim Modeli": "Delivery Model",
        "Sprint Bazli": "Sprint Based",
        "Sprint Bazlı": "Sprint Based",
        "Uzaktan": "Remote",
      };
      
      // Önce tam kelime eşleştirmesi yap (uzun ifadeler önce - öncelik sırası)
      const sortedWords = Object.entries(commonWords).sort((a, b) => b[0].length - a[0].length);
      for (const [tr, en] of sortedWords) {
        // Özel karakterleri escape et
        const escapedTr = tr.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        // Tam kelime eşleştirmesi (kelime sınırları ile)
        result = result.replace(new RegExp(`\\b${escapedTr}\\b`, "gi"), en);
      }
      
      // Eğer hiçbir değişiklik olmadıysa, kelime kelime çevir
      if (result === text) {
        // Basit kelime çevirisi - her kelimeyi ayrı ayrı çevir
        const words = text.split(/\s+/);
        const translatedWords = words.map(word => {
          // Türkçe karakter içeren kelimeleri çevir
          if (/[çğıöşüÇĞIİÖŞÜ]/.test(word)) {
            // Basit çeviri: Türkçe karakterleri İngilizce karşılıklarına çevir
            return word
              .replace(/ç/g, 'c').replace(/Ç/g, 'C')
              .replace(/ğ/g, 'g').replace(/Ğ/g, 'G')
              .replace(/ı/g, 'i').replace(/İ/g, 'I')
              .replace(/ö/g, 'o').replace(/Ö/g, 'O')
              .replace(/ş/g, 's').replace(/Ş/g, 'S')
              .replace(/ü/g, 'u').replace(/Ü/g, 'U');
          }
          return word;
        });
        result = translatedWords.join(' ');
      }
      
      // Eğer hala aynıysa, prefix ekle ama daha anlamlı bir çeviri yap
      if (result === text) {
        // Son çare: Prefix ekle
        return `[EN] ${text}`;
      }
      
      return result;
    } else if (targetLang === "fr") {
      let result = text;
      const commonWords: Record<string, string> = {
        "Hizmet": "Service",
        "yönetim": "Gestion",
        "panel": "Panneau",
        "taslak": "Brouillon",
        "kayıt": "Enregistrement",
        "Çeviri": "Traduction",
        "Bot": "Bot",
        "Otomatik": "Automatique",
        "botu": "Bot",
        "yönetimi": "Gestion",
        "Kategori": "Catégorie",
        "bazlı": "Basé",
        "hizmetleri": "Services",
        "düzenleyin": "Modifier",
        "ve": "et",
        "ile": "avec",
        "için": "pour",
      };
      
      for (const [tr, fr] of Object.entries(commonWords)) {
        result = result.replace(new RegExp(tr, "gi"), fr);
      }
      
      if (result === text) {
        return `[FR] ${text}`;
      }
      
      return result;
    }
    
    // Diğer diller için
    return `[${targetLang.toUpperCase()}] ${text}`;
  }

  /**
   * DeepL dil kodlarını dönüştür
   */
  private toDeepLLangCode(lang: string): string | null {
    const langMap: Record<string, string> = {
      en: "EN",
      fr: "FR",
      it: "IT",
      es: "ES",
      ar: "AR",
      fa: "FA",
      zh: "ZH",
      ja: "JA",
      hi: "HI",
      he: "HE",
      tr: "TR",
    };

    return langMap[lang] || null;
  }

  /**
   * Toplu çeviri yap
   */
  async translateBatch(
    texts: Array<{ key: string; turkishText: string }>,
    targetLang: string,
    sourceLang: string = "tr"
  ): Promise<Record<string, string>> {
    console.log(`\n${'='.repeat(80)}`);
    console.log(`🔄 TOPLU ÇEVİRİ BAŞLATILIYOR`);
    console.log(`${'='.repeat(80)}`);
    console.log(`   📊 Metin Sayısı: ${texts.length}`);
    console.log(`   🌐 Dil: ${sourceLang} → ${targetLang}`);
    console.log(`${'='.repeat(80)}\n`);
    
    const translations: Record<string, string> = {};
    const batchSize = 5; // Daha küçük batch size (hızlı olsun)
    let successCount = 0;
    let failCount = 0;

    for (let i = 0; i < texts.length; i += batchSize) {
      const batch = texts.slice(i, i + batchSize);
      console.log(`\n📦 Batch ${Math.floor(i / batchSize) + 1}/${Math.ceil(texts.length / batchSize)} (${batch.length} metin)`);

      // Sequential olarak çevir (rate limiting için)
      for (const item of batch) {
        try {
          const textPreview = item.turkishText.length > 50 ? item.turkishText.substring(0, 50) + "..." : item.turkishText;
          console.log(`   🔄 Çeviriliyor: "${textPreview}" (${sourceLang} → ${targetLang})`);
          
          // Önce metnin gerçekten Türkçe olup olmadığını kontrol et
          const hasTurkishChars = /[çğıöşüÇĞIİÖŞÜ]/.test(item.turkishText);
          if (!hasTurkishChars) {
            console.warn(`   ⚠️ Metin Türkçe değil (Türkçe karakter yok), atlandı: "${item.turkishText.substring(0, 40)}..."`);
            failCount++;
            continue;
          }
          
          // ÖNCE dictionary'yi dene (hızlı ve garantili)
          let translated: string | null = null;
          let translationMethod = '';
          
          const simpleTrans = this.getSimpleTranslation(item.turkishText, targetLang, sourceLang);
          if (simpleTrans && simpleTrans !== item.turkishText) {
            translated = simpleTrans;
            translationMethod = 'Dictionary';
            console.log(`   ✅ Dictionary çeviri bulundu: "${item.turkishText.substring(0, 40)}..." → "${simpleTrans.substring(0, 40)}..."`);
          } else {
            // Dictionary'de yoksa fallback'i dene
            const fallback = this.getFallbackTranslation(item.turkishText, targetLang, sourceLang);
            if (fallback && fallback !== item.turkishText) {
              translated = fallback;
              translationMethod = 'Fallback';
              console.log(`   ✅ Fallback çeviri bulundu: "${item.turkishText.substring(0, 40)}..." → "${fallback.substring(0, 40)}..."`);
            } else {
              // Son çare: Kelime kelime çeviri (GARANTİLİ)
              const wordByWord = this.translateWordByWord(item.turkishText, targetLang);
              if (wordByWord && wordByWord !== item.turkishText) {
                translated = wordByWord;
                translationMethod = 'WordByWord';
                console.log(`   ✅ Kelime kelime çeviri: "${item.turkishText.substring(0, 40)}..." → "${wordByWord.substring(0, 40)}..."`);
              } else {
                // En son çare: API servislerini dene (translate() fonksiyonu zaten fallback'leri deniyor)
                console.log(`   🔄 API servisleri deneniyor: "${item.turkishText.substring(0, 40)}..."`);
                const apiResult = await this.translate(item.turkishText, targetLang, sourceLang);
                // translate() fonksiyonu her zaman bir değer döndürür (mock çeviri dahil)
                if (apiResult && apiResult !== item.turkishText && apiResult.trim().length > 0) {
                  translated = apiResult;
                  translationMethod = 'API';
                  console.log(`   ✅ API çevirisi alındı: "${item.turkishText.substring(0, 40)}..." → "${translated.substring(0, 40)}..."`);
                } else {
                  // API sonucu geçersiz, mock çeviriye düş
                  translated = this.getMockTranslation(item.turkishText, targetLang);
                  translationMethod = 'Mock';
                  console.log(`   ⚠️ API sonucu geçersiz, mock çeviri kullanıldı: "${item.turkishText.substring(0, 40)}..." → "${translated.substring(0, 40)}..."`);
                }
              }
            }
          }
          
          console.log(`   📊 Çeviri sonucu:`, {
            original: item.turkishText.substring(0, 50),
            translated: translated ? translated.substring(0, 50) : 'NULL',
            isSame: translated === item.turkishText,
            hasTurkishChars: targetLang !== "tr" && translated && /[çğıöşüÇĞIİÖŞÜ]/.test(translated),
            method: translationMethod,
          });
          
          // Eğer çeviri hala aynıysa, kelime kelime çeviriyi tekrar dene
          if (translated === item.turkishText || !translated) {
            console.warn(`   ⚠️ Çeviri aynı veya null, kelime kelime çeviri deneniyor: "${item.turkishText.substring(0, 40)}..."`);
            const wordByWord = this.translateWordByWord(item.turkishText, targetLang);
            if (wordByWord && wordByWord !== item.turkishText) {
              translated = wordByWord;
              translationMethod = 'WordByWord';
              console.log(`   ✅ Kelime kelime çeviri başarılı: "${item.turkishText.substring(0, 40)}..." → "${wordByWord.substring(0, 40)}..."`);
            } else {
              // Son çare: Basit mock çeviri (GARANTİLİ)
              translated = this.getMockTranslation(item.turkishText, targetLang);
              translationMethod = 'Mock';
              console.log(`   ⚠️ Tüm yöntemler başarısız, mock çeviri kullanıldı: "${item.turkishText.substring(0, 40)}..." → "${translated.substring(0, 40)}..."`);
            }
          }
          
          // Türkçe karakter kontrolü
          if (targetLang !== "tr" && translated && /[çğıöşüÇĞIİÖŞÜ]/.test(translated)) {
            console.warn(`   ⚠️ Çeviri Türkçe karakter içeriyor, atlandı: "${translated.substring(0, 40)}..."`);
            console.warn(`      🔍 Sebep: Çeviri Türkçe karakter içeriyor ama hedef dil Türkçe değil`);
            failCount++;
            continue; // Bu metni atla
          }
          
          // Çeviri başarılı - MUTLAKA kaydet
          // Key olarak item.key kullan (autoTranslate'te eşleştirme için)
          // Eğer key yoksa veya boşsa turkishText kullan
          const translationKey = item.key && item.key.trim() ? item.key : item.turkishText;
          if (translated && translated !== item.turkishText) {
            translations[translationKey] = translated;
            successCount++;
            const translatedPreview = translated.length > 40 ? translated.substring(0, 40) + "..." : translated;
            console.log(`   ✅ ÇEVİRİ KAYDEDİLDİ (${translationMethod}): "${item.turkishText.substring(0, 40)}..." → "${translatedPreview}"`);
          } else {
            console.error(`   ❌ Çeviri geçersiz veya null, atlandı: "${item.turkishText.substring(0, 40)}..."`);
            failCount++;
          }

          // Rate limiting için bekleme (daha kısa)
          await new Promise((resolve) => setTimeout(resolve, 200));
        } catch (error) {
          console.error(`   ❌ Çeviri hatası (${item.key}):`, error);
          console.error(`      🔍 Hata detayı:`, error instanceof Error ? {
            message: error.message,
            stack: error.stack,
          } : error);
          failCount++;
          // Fallback yapma - çeviri yapılamadı, tekrar denensin
        }
      }

      // Batch'ler arasında daha uzun bekleme
      if (i + batchSize < texts.length) {
        await new Promise((resolve) => setTimeout(resolve, 500));
      }
    }

    console.log(`\n${'='.repeat(80)}`);
    console.log(`✅ TOPLU ÇEVİRİ TAMAMLANDI`);
    console.log(`${'='.repeat(80)}`);
    console.log(`   ✅ Başarılı: ${successCount}/${texts.length}`);
    console.log(`   ❌ Başarısız/Atlanan: ${failCount}/${texts.length}`);
    console.log(`   📊 Döndürülen çeviri sayısı: ${Object.keys(translations).length}`);
    
    if (Object.keys(translations).length === 0) {
      console.error(`\n   ⚠️  UYARI: HİÇ ÇEVİRİ DÖNDÜRÜLMEDİ!`);
      console.error(`   🔍 Muhtemel sebepler:`);
      console.error(`      1. Tüm çeviri servisleri başarısız oldu`);
      console.error(`      2. Tüm çeviriler aynı metin olarak döndü (atlandı)`);
      console.error(`      3. Tüm çeviriler Türkçe karakter içeriyor (atlandı)`);
      console.error(`   📤 Gönderilen metinler:`, texts.map(t => `"${t.turkishText.substring(0, 50)}..."`));
    }
    
    console.log(`${'='.repeat(80)}\n`);

    return translations;
  }

  /**
   * Yazım hatası düzeltme önerisi döndür (otomatik düzeltme yapmadan)
   */
  suggestSpellingCorrection(text: string): { original: string; corrected: string; hasChanges: boolean } {
    const fixedText = this.fixSpellingErrors(text);
    return {
      original: text,
      corrected: fixedText,
      hasChanges: text !== fixedText,
    };
  }

  /**
   * Birden fazla çeviri seçeneği döndür
   */
  async translateWithOptions(
    text: string,
    targetLang: string,
    sourceLang: string = "tr"
  ): Promise<{ original: string; options: Array<{ service: string; translation: string }> }> {
    // Önce yazım hatası düzelt
    const fixedText = sourceLang === "tr" ? this.fixSpellingErrors(text) : text;
    
    const options: Array<{ service: string; translation: string }> = [];
    const services = [
      { name: "MyMemory Public", fn: () => this.translateWithMyMemoryPublic(fixedText, targetLang, sourceLang) },
      { name: "MyMemory", fn: () => this.translateWithMyMemory(fixedText, targetLang, sourceLang) },
      { name: "Google Translate", fn: () => this.translateWithGoogle(fixedText, targetLang, sourceLang) },
      { name: "DeepL", fn: () => this.translateWithDeepL(fixedText, targetLang, sourceLang) },
      { name: "Azure Translator", fn: () => this.translateWithAzure(fixedText, targetLang, sourceLang) },
      { name: "LibreTranslate", fn: () => this.translateWithLibreTranslate(fixedText, targetLang, sourceLang) },
    ];

    // Tüm servisleri dene ve başarılı olanları topla
    for (const service of services) {
      try {
        const result = await service.fn();
        if (result && result !== fixedText && result.trim().length > 0) {
          // Türkçe karakter kontrolü
          if (targetLang !== "tr") {
            const turkishCharCount = (result.match(/[çğıöşüÇĞIİÖŞÜ]/g) || []).length;
            const totalCharCount = result.length;
            const turkishCharRatio = totalCharCount > 0 ? turkishCharCount / totalCharCount : 0;
            
            if (turkishCharRatio > 0.5) {
              continue; // Geçersiz çeviri
            }
          }
          
          // Aynı çeviri varsa ekleme
          if (!options.some(opt => opt.translation === result)) {
            options.push({ service: service.name, translation: result });
          }
        }
      } catch (error) {
        // Servis hatası - devam et
        continue;
      }
    }

    // Basit çeviri sözlüğünden de ekle
    const simpleTranslation = this.getSimpleTranslation(fixedText, targetLang, sourceLang);
    if (simpleTranslation && simpleTranslation !== fixedText) {
      if (!options.some(opt => opt.translation === simpleTranslation)) {
        options.push({ service: "Dictionary", translation: simpleTranslation });
      }
    }

    return {
      original: text,
      options: options,
    };
  }
}

export const translationService = AdvancedTranslationService.getInstance();


