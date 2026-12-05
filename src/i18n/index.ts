import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import bn from './bn.json'
import en from './en.json'
import { readStored, writeStored } from '../shared/lib/storage'

export type Language = 'bn' | 'en'

const LANGUAGE_KEY = 'shotorko.language'

function storedLanguage(): Language {
  return readStored(LANGUAGE_KEY) === 'en' ? 'en' : 'bn'
}

void i18n.use(initReactI18next).init({
  resources: { bn: { translation: bn }, en: { translation: en } },
  lng: storedLanguage(),
  fallbackLng: 'bn',
  interpolation: { escapeValue: false },
})

document.documentElement.lang = i18n.language

i18n.on('languageChanged', (language) => {
  document.documentElement.lang = language
  writeStored(LANGUAGE_KEY, language)
})

export { i18n }
