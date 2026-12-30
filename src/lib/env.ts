const IS_PRODUCTION = process.env.NODE_ENV === 'production'

const REQUIRED = ['NEXTAUTH_SECRET']
const DB_VARS = ['DATABASE_URL', 'TURSO_DATABASE_URL']
const RAZORPAY_REQUIRED = ['RAZORPAY_KEY_ID', 'RAZORPAY_KEY_SECRET', 'RAZORPAY_WEBHOOK_SECRET']
const STRIPE_REQUIRED = ['STRIPE_SECRET_KEY']

export function getMissingEnvVars(): string[] {
  const missing: string[] = []

  for (const key of REQUIRED) {
    if (!process.env[key]) missing.push(key)
  }

  if (!DB_VARS.some(k => process.env[k])) {
    missing.push('DATABASE_URL (or TURSO_DATABASE_URL)')
  }

  const hasRazorpay = RAZORPAY_REQUIRED.some(k => process.env[k])
  if (hasRazorpay) {
    for (const key of RAZORPAY_REQUIRED) {
      if (!process.env[key]) missing.push(key)
    }
  }

  const hasStripe = STRIPE_REQUIRED.some(k => process.env[k])
  if (hasStripe) {
    for (const key of STRIPE_REQUIRED) {
      if (!process.env[key]) missing.push(key)
    }
  }

  if (process.env.NEXTAUTH_SECRET && process.env.NEXTAUTH_SECRET.length < 32) {
    missing.push('NEXTAUTH_SECRET (must be at least 32 characters)')
  }

  return missing
}

/**
 * Non-fatal issues. The app runs without these, but a feature stays offline:
 * the AI assistant returns a clear 503 until GEMINI_API_KEY is set.
 */
export function getEnvWarnings(): string[] {
  const warnings: string[] = []

  if (!process.env.GEMINI_API_KEY && !process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
    warnings.push('GEMINI_API_KEY — AI assistant disabled until set (get one at https://aistudio.google.com/apikey)')
  }

  return warnings
}

export function validateEnv(): boolean {
  const missing = getMissingEnvVars()

  for (const key of getEnvWarnings()) {
    console.warn(`[env] Warning: ${key}`)
  }

  if (missing.length === 0) return true

  if (IS_PRODUCTION) {
    throw new Error(`Missing or invalid environment variables: ${missing.join(', ')}`)
  }

  for (const key of missing) {
    console.warn(`[env] Missing: ${key}`)
  }
  return false
}