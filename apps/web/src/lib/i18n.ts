import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from '../locales/en';
import nl from '../locales/nl';

i18n
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      nl: { translation: nl },
    },
    lng: localStorage.getItem('bh_lang') ?? 'nl',
    fallbackLng: 'nl',
    supportedLngs: ['nl', 'en'],
    interpolation: {
      escapeValue: false,
    },
  });

i18n.on('languageChanged', (lng) => {
  localStorage.setItem('bh_lang', lng);
});

export default i18n;
