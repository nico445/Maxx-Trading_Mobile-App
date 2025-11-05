import i18n from 'i18next';
import {initReactI18next} from 'react-i18next';

import itTranslation from './locales/it.json';
import esTranslation from './locales/es.json';
import enTranslation from './locales/en.json';

i18n.use(initReactI18next).init({
  // debug: true,
  fallbackLng: 'it',
  lng: 'it',
  supportedLngs: ['it', 'es', 'en'],
  resources: {
    it: {
      translation: itTranslation,
    },
    es: {
      translation: esTranslation,
    },
    en: {
      translation: enTranslation,
    },
  },
});

export default i18n;
