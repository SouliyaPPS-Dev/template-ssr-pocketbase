import { useForm } from '@tanstack/react-form'
import { useNavigate } from '@tanstack/react-router'
import { toast } from 'sonner'
import { pb } from '~/lib/pocketbase'
import type { LoginForm } from '../types'
import { loginSchema } from '../types'
import { loginUser } from '../auth.functions'
import { setAuthCookies } from '~/lib/auth-client'
import { useTranslation } from 'react-i18next'
import { getLanguageByCode } from '~/lib/i18n'

/**
 * Hook for phone/password login
 * Server function handles PocketBase auth, client saves to authStore + cookies
 */
export function useLoginForm() {
  const navigate = useNavigate()
  const { i18n } = useTranslation()
  const currentLang = getLanguageByCode(i18n.language)?.code || 'en'

  // ---------------------------------------------------------------------------
  // PHONE LOGIN
  // ---------------------------------------------------------------------------
  const handlePhoneLogin = async (values: LoginForm) => {
    const authData = await loginUser({ data: values })

    // Save auth to client-side store
    pb.authStore.save(authData.token, authData.record as never)

    // Save to cookies for SSR persistence
    const customerId = (authData.record as { id: string }).id
    setAuthCookies(authData.token, customerId)

    toast.success('Login successful!')
    navigate({ to: '/$lang', params: { lang: currentLang } })
  }

  // ---------------------------------------------------------------------------
  // GOOGLE OAUTH
  // ---------------------------------------------------------------------------
  const handleGoogleLogin = async () => {
    await pb.collection('customers').authWithOAuth2({ provider: 'google' })

    // Save to cookies for SSR persistence
    if (pb.authStore.token && pb.authStore.record) {
      const customerId = (pb.authStore.record as { id: string }).id
      setAuthCookies(pb.authStore.token, customerId)
    }

    toast.success('Login successful!')
    navigate({ to: '/$lang', params: { lang: currentLang } })
  }

  // ---------------------------------------------------------------------------
  // FORM SETUP
  // ---------------------------------------------------------------------------
  const form = useForm({
    defaultValues: { phone: '', password: '' } as LoginForm,
    validators: {
      onChange: loginSchema,
      onMount: loginSchema,
    },
    onSubmit: async ({ value }) => {
      try {
        await handlePhoneLogin(value)
      } catch (error: unknown) {
        const message = (error as Error).message || 'Login failed'
        toast.error(message)
      }
    },
  })

  return {
    form,
    loginWithGoogle: handleGoogleLogin,
  }
}
