import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Language, getTranslation, Translations } from './translations';
import { pricingFallbacks } from './pricingTranslationsFallback';

interface LanguageContextType {
  currentLanguage: Language;
  setLanguage: (language: Language) => void;
  t: (key: keyof Translations) => string;
  isLoading: boolean;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

interface LanguageProviderProps {
  children: ReactNode;
  initialLanguage?: Language;
}

export const LanguageProvider: React.FC<LanguageProviderProps> = ({ children, initialLanguage }) => {
  const [currentLanguage, setCurrentLanguage] = useState<Language>(initialLanguage || 'en');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Safely try to get language from localStorage
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const savedLanguage = localStorage.getItem('haccp_language');
        if (savedLanguage && ['en', 'ga', 'fr', 'de', 'es'].includes(savedLanguage)) {
          setCurrentLanguage(savedLanguage as Language);
        } else {
          // Try to detect browser language
          if (typeof navigator !== 'undefined' && navigator.language) {
            const browserLanguage = navigator.language.toLowerCase();
            if (browserLanguage.startsWith('ga')) {
              setCurrentLanguage('ga');
            } else if (browserLanguage.startsWith('fr')) {
              setCurrentLanguage('fr');
            } else if (browserLanguage.startsWith('de')) {
              setCurrentLanguage('de');
            } else if (browserLanguage.startsWith('es')) {
              setCurrentLanguage('es');
            } else {
              setCurrentLanguage('en');
            }
          } else {
            setCurrentLanguage('en');
          }
        }
      } else {
        // Fallback to English if localStorage is not available
        setCurrentLanguage('en');
      }
    } catch (error) {
      console.warn('Language initialization error:', error);
      setCurrentLanguage('en');
    }
    setIsLoading(false);
  }, []);

  const setLanguage = (language: Language) => {
    setCurrentLanguage(language);
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.setItem('haccp_language', language);
      }
    } catch (error) {
      console.warn('Failed to save language preference:', error);
    }
  };

  const t = (key: keyof Translations): string => {
    try {
      return getTranslation(key, currentLanguage);
    } catch (error) {
      console.warn('Translation error for key:', key, error);
      
      // Fallback to pricing translations if key is missing
      try {
        if (key in pricingFallbacks) {
          return (pricingFallbacks as any)[key];
        }
      } catch (fallbackError) {
        console.warn('Pricing fallback error:', fallbackError);
      }
      
      // Fallback to English if available
      if (currentLanguage !== 'en') {
        try {
          return getTranslation(key, 'en');
        } catch (englishError) {
          console.warn('English fallback error:', englishError);
        }
      }
      
      // Return the key itself as last resort with safe string conversion
      return String(key).replace(/_/g, ' ').replace(/([A-Z])/g, ' $1').trim();
    }
  };

  return (
    <LanguageContext.Provider value={{ currentLanguage, setLanguage, t, isLoading }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};