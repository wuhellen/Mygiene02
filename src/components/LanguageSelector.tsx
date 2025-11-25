import React, { useState } from 'react';
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Globe, Languages } from "lucide-react";
import { Language, languageNames, getLanguageFlag } from '../utils/translations';

interface LanguageSelectorProps {
  onLanguageChange: (language: Language) => void;
  selectedLanguage: Language;
  compact?: boolean;
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({ 
  onLanguageChange, 
  selectedLanguage, 
  compact = false 
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const languages: Language[] = ['en', 'ga', 'fr', 'de', 'es'];

  if (compact) {
    return (
      <div className="relative">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center space-x-2"
        >
          <Globe className="w-4 h-4" />
          <span>{getLanguageFlag(selectedLanguage)}</span>
        </Button>
        
        {isOpen && (
          <div className="absolute right-0 top-full mt-2 bg-background border rounded-lg shadow-lg z-50 min-w-48">
            {languages.map((lang) => (
              <button
                key={lang}
                onClick={() => {
                  onLanguageChange(lang);
                  setIsOpen(false);
                }}
                className={`w-full px-4 py-2 text-left hover:bg-muted transition-colors flex items-center space-x-3 ${
                  selectedLanguage === lang ? 'bg-muted' : ''
                }`}
              >
                <span className="text-lg">{getLanguageFlag(lang)}</span>
                <span className="font-medium">{languageNames[lang]}</span>
              </button>
            ))}
            
            <div className="border-t pt-2 pb-2">
              <button
                onClick={() => {
                  onLanguageChange('en');
                  setIsOpen(false);
                }}
                className="w-full px-4 py-2 text-left hover:bg-muted transition-colors text-sm text-muted-foreground"
              >
                🇬🇧 Switch to English
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Languages className="w-5 h-5" />
          <span>Select Your Language / Roghnaigh Do Theanga</span>
        </CardTitle>
        <CardDescription>
          Choose your preferred language for the platform
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {languages.map((lang) => (
          <button
            key={lang}
            onClick={() => onLanguageChange(lang)}
            className={`w-full p-4 border rounded-lg text-left transition-all hover:shadow-md ${
              selectedLanguage === lang 
                ? 'border-green-500 bg-green-50 shadow-sm' 
                : 'border-border hover:border-green-300'
            }`}
          >
            <div className="flex items-center space-x-4">
              <span className="text-2xl">{getLanguageFlag(lang)}</span>
              <div>
                <div className="font-medium">{languageNames[lang]}</div>
                {lang === 'ga' && (
                  <div className="text-sm text-muted-foreground">Irish / Gaeilge</div>
                )}
                {lang === 'en' && (
                  <div className="text-sm text-muted-foreground">Default platform language</div>
                )}
              </div>
            </div>
          </button>
        ))}
      </CardContent>
    </Card>
  );
};

export default LanguageSelector;