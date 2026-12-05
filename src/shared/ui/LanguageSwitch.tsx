import { useTranslation } from 'react-i18next'
import type { Language } from '../../i18n'
import { useLanguage } from '../lib/language'

const LANGUAGES: Language[] = ['bn', 'en']

export function LanguageSwitch() {
  const { t, i18n } = useTranslation()
  const language = useLanguage()
  return (
    <div role="group" aria-label={t('language.label')} className="flex shrink-0 rounded-control border border-border">
      {LANGUAGES.map((option) => (
        <button
          key={option}
          type="button"
          lang={option}
          aria-pressed={language === option}
          onClick={() => void i18n.changeLanguage(option)}
          className={`min-h-11 px-3 text-sm font-semibold first:rounded-s-control last:rounded-e-control ${
            language === option ? 'bg-text text-on-brand' : 'text-text-muted hover:text-text'
          }`}
        >
          {t(`language.${option}`)}
        </button>
      ))}
    </div>
  )
}
