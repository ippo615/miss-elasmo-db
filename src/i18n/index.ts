import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

// Import translation files
import en from '../locales/en.json';
import es from '../locales/es.json';
import ja from '../locales/ja.json';

// Supported languages configuration
export const supportedLanguages = [
  { code: 'en', name: 'English', nativeName: 'English' },
  { code: 'es', name: 'Spanish', nativeName: 'Español' },
  { code: 'ja', name: 'Japanese', nativeName: '日本語' },
] as const;

export type LanguageCode = (typeof supportedLanguages)[number]['code'];

// Initialize i18next
i18n
  // Detect user language
  .use(LanguageDetector)
  // Pass i18n instance to react-i18next
  .use(initReactI18next)
  // Initialize configuration
  .init({
    // Default language
    fallbackLng: 'en',

    // Available languages
    supportedLngs: supportedLanguages.map((lang) => lang.code),

    // Translation resources
    resources: {
      en: { translation: en },
      es: { translation: es },
      ja: { translation: ja },
    },

    // Interpolation settings
    interpolation: {
      // React already handles XSS protection
      escapeValue: false,
    },

    // Detection options
    detection: {
      // Order of language detection
      order: ['localStorage', 'navigator', 'htmlTag'],
      // Cache user language preference
      caches: ['localStorage'],
      // LocalStorage key
      lookupLocalStorage: 'i18nextLng',
    },

    // React settings
    react: {
      // Wait for translations to load
      useSuspense: true,
    },
  });

export default i18n;
