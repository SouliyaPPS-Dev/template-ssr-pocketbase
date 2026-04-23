import { createFileRoute, redirect } from '@tanstack/react-router'
import { getI18n, getLanguageByCode } from '~/lib/i18n'

export const Route = createFileRoute('/')({
  // Redirect to language route based on current i18n language
  beforeLoad: async () => {
    const i18n = getI18n()
    const currentLang = getLanguageByCode(i18n.language)?.code || 'en'
    throw redirect({ to: '/$lang', params: { lang: currentLang } })
  },
})
