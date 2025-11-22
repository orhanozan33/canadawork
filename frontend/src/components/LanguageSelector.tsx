import "./LanguageSelector.css";
import { useLanguage } from "../context/LanguageContext";

// Language list - Sıralama: 1. İngilizce (varsayılan), 2. Fransızca, 3. Türkçe, 4. Diğer diller
const languages = [
  { code: "en", label: "English", flag: "https://flagcdn.com/w80/gb.png", country: "United Kingdom" },
  { code: "fr", label: "Français", flag: "https://flagcdn.com/w80/fr.png", country: "France" },
  { code: "tr", label: "Türkçe", flag: "https://flagcdn.com/w80/tr.png", country: "Türkiye" },
  { code: "it", label: "Italiano", flag: "https://flagcdn.com/w80/it.png", country: "İtalya" },
  { code: "es", label: "Español", flag: "https://flagcdn.com/w80/es.png", country: "España" },
  { code: "ar", label: "العربية", flag: "https://flagcdn.com/w80/sa.png", country: "Suudi Arabistan" },
  { code: "fa", label: "فارسی", flag: "https://flagcdn.com/w80/ir.png", country: "İran" },
  { code: "zh", label: "中文", flag: "https://flagcdn.com/w80/cn.png", country: "Çin" },
  { code: "ja", label: "日本語", flag: "https://flagcdn.com/w80/jp.png", country: "Japonya" },
  { code: "hi", label: "हिन्दी", flag: "https://flagcdn.com/w80/in.png", country: "Hindistan" },
  { code: "he", label: "עברית", flag: "https://flagcdn.com/w80/il.png", country: "İsrail" },
];

interface LanguageSelectorProps {
  reverse?: boolean;
}

export default function LanguageSelector({ reverse = false }: LanguageSelectorProps) {
  const { language: currentLanguage, setLanguage } = useLanguage();

  function onSelect(lang: typeof languages[0]) {
    if (!lang) return;
    try {
      if (typeof localStorage !== "undefined") localStorage.setItem("canadawork_language", lang.code);
    } catch (e) {
      // ignore localStorage errors
    }
    setLanguage(lang.code);
  }

  const displayLanguages = reverse ? [...languages].reverse() : languages;

  return (
    <div className="language-selector language-selector--horizontal">
      {displayLanguages.map((lang) => (
        <button
          key={lang.code}
          type="button"
          onClick={() => onSelect(lang)}
          className={`language-selector__flag-button ${currentLanguage === lang.code ? "is-selected" : ""}`}
          aria-label={lang.label}
          title={lang.label}
        >
          <img 
            src={lang.flag} 
            alt={lang.label}
            className="language-selector__flag"
            loading="eager"
            onError={(e) => {
              // Fallback to emoji if image fails to load
              const target = e.currentTarget;
              target.style.display = 'none';
              const emoji = document.createElement('span');
              emoji.textContent = '🇬🇧';
              emoji.className = 'language-selector__flag';
              emoji.style.fontSize = '24px';
              target.parentNode?.insertBefore(emoji, target);
            }}
          />
        </button>
      ))}
    </div>
  );
}
