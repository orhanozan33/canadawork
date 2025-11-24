import "./LanguageSelector.css";
import { useLanguage } from "../context/LanguageContext";
import { useState, useEffect, useRef } from "react";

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
  const [isOpen, setIsOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Check if mobile on mount and resize
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen]);

  function onSelect(lang: typeof languages[0]) {
    if (!lang) return;
    try {
      if (typeof localStorage !== "undefined") localStorage.setItem("canadawork_language", lang.code);
    } catch {
      // ignore localStorage errors
    }
    setLanguage(lang.code);
    setIsOpen(false);
  }

  const displayLanguages = reverse ? [...languages].reverse() : languages;
  const currentLang = displayLanguages.find(lang => lang.code === currentLanguage) || displayLanguages[0];

  // Mobile: Show dropdown (only selected language visible)
  if (isMobile) {
    return (
      <div className="language-selector language-selector--mobile" ref={dropdownRef}>
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="language-selector__mobile-button"
          aria-label={currentLang.label}
          aria-expanded={isOpen}
        >
          <img 
            src={currentLang.flag} 
            alt={currentLang.label}
            className="language-selector__flag"
            loading="eager"
            onError={(e) => {
              const target = e.currentTarget;
              target.style.display = 'none';
              const emoji = document.createElement('span');
              emoji.textContent = '🇬🇧';
              emoji.className = 'language-selector__flag';
              emoji.style.fontSize = '20px';
              target.parentNode?.insertBefore(emoji, target);
            }}
          />
          <span className="language-selector__mobile-arrow">▼</span>
        </button>
        {isOpen && (
          <div className="language-selector__dropdown">
            <div className="language-selector__header">Select Language</div>
            <ul className="language-selector__list">
              {displayLanguages.map((lang) => (
                <li key={lang.code}>
                  <button
                    type="button"
                    onClick={() => onSelect(lang)}
                    className={`language-selector__option ${currentLanguage === lang.code ? "is-selected" : ""}`}
                    aria-label={lang.label}
                  >
                    <img 
                      src={lang.flag} 
                      alt={lang.label}
                      className="language-selector__option-flag"
                      loading="lazy"
                      onError={(e) => {
                        const target = e.currentTarget;
                        target.style.display = 'none';
                        const emoji = document.createElement('span');
                        emoji.textContent = '🇬🇧';
                        emoji.className = 'language-selector__option-flag';
                        emoji.style.fontSize = '20px';
                        target.parentNode?.insertBefore(emoji, target);
                      }}
                    />
                    <span className="language-selector__option-label">{lang.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    );
  }

  // Desktop: Show horizontal flags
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
