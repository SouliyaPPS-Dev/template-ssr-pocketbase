import { useForm } from '@tanstack/react-form'
import { useNavigate } from '@tanstack/react-router'
import { toast } from 'sonner'
import { pb } from '~/lib/pocketbase'
import { registerUser } from '../auth.functions'
import type { RegisterForm } from '../types'
import { registerSchema } from '../types'
import { useTranslation } from 'react-i18next'
import { getLanguageByCode } from '~/lib/i18n'

// =============================================================================
// COOKIE HELPERS
// =============================================================================

/** Set auth cookies for persistent session */
function setAuthCookies(token: string, customerId: string) {
  if (typeof document === 'undefined') return
  const options = 'path=/; max-age=2592000; SameSite=Lax' // 30 days
  document.cookie = `pb_token=${token}; ${options}`
  document.cookie = `customer_id=${customerId}; ${options}`
}

/**
 * Hook for user registration
 * Server function handles create + auto-login, client saves to authStore + cookies
 */
export function useRegisterForm() {
  const navigate = useNavigate()
  const { i18n } = useTranslation()
  const currentLang = getLanguageByCode(i18n.language)?.code || 'en'

  // ---------------------------------------------------------------------------
  // REGISTRATION HANDLER
  // ---------------------------------------------------------------------------
  const handleRegister = async (values: RegisterForm) => {
    // Server function handles: create user + auto-login
    const authData = await registerUser({ data: values })

    // Save auth to client-side store
    pb.authStore.save(authData.token, authData.record as never)

    // Save to cookies for SSR persistence
    const customerId = (authData.record as { id: string }).id
    setAuthCookies(authData.token, customerId)

    toast.success('Registration successful!')
    navigate({ to: '/$lang', params: { lang: currentLang } })
  }

  // ---------------------------------------------------------------------------
  // FORM SETUP
  // ---------------------------------------------------------------------------
  const form = useForm({
    defaultValues: {
      username: '',
      name: '',
      phone_number: '',
      email: '',
      emailVisibility: true,
      avatar:
        'https://static.vecteezy.com/system/resources/thumbnails/006/487/917/small_2x/man-avatar-icon-free-vector.jpg',
      password: '',
      passwordConfirm: '',
      status: true,
      verified: true,
    } as RegisterForm,
    validators: {
      onChange: registerSchema,
      onMount: registerSchema,
    },
    onSubmit: async ({ value }) => {
      try {
        await handleRegister(value)
      } catch (error: unknown) {
        const err = error as { data?: { message?: string }; message?: string }
        const message = err.data?.message || err.message || 'Failed to register'
        toast.error(message)
      }
    },
  })

  return { form, handleRegister }
}
