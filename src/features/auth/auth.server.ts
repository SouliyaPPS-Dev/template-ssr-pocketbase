/**
 * Server-only authentication module
 * All PocketBase calls run exclusively on the server
 */
import { serverPB } from '~/lib/pocketbase'
import type { AuthResult, CustomerRecord, RegisterForm } from './types'

// =============================================================================
// AUTH OPERATIONS
// =============================================================================

/**
 * Authenticate user with phone and password
 * @throws Error if credentials are invalid
 */
export async function loginWithPhone(
  phone: string,
  password: string,
): Promise<AuthResult> {
  const authData = await serverPB.send('/cust/auth/phone-login', {
    method: 'POST',
    body: { phone, password },
    headers: { 'Content-Type': 'application/json' },
  })

  if (!authData?.token || !authData?.record) {
    throw new Error('Invalid credentials')
  }

  return {
    token: authData.token,
    record: authData.record as CustomerRecord,
  }
}

/**
 * Register new customer and auto-login
 * @throws Error if registration or auto-login fails
 */
export async function registerAndLogin(
  data: RegisterForm,
): Promise<AuthResult> {
  // Step 1: Create customer record
  await serverPB.collection('customers').create({
    username: data.username,
    name: data.name,
    phone_number: data.phone_number,
    email: data.email,
    emailVisibility: data.emailVisibility,
    password: data.password,
    passwordConfirm: data.passwordConfirm,
    address_id: data.address_id,
    status: data.status,
    verified: true,
  })

  // Step 2: Auto-login with credentials
  return loginWithPhone(data.phone_number, data.password)
}
