// Membership form options and fees. Edit here to change the form.

/**
 * DEMO MODE: no payment is taken and nothing is saved.
 * Set to false once the backend and payment gateway are connected
 * (see src/lib/membership-api.ts).
 */
export const DEMO_MODE = true

export type Gender = 'Male' | 'Female'
export type PlanId = 'monthly' | 'yearly'

export interface Plan {
  id: PlanId
  label: string
  /** Fee in rupees. ⚠️ Placeholder amounts until the Jamiat confirms. */
  amount: number
  /** How long one payment keeps the membership valid. */
  months: number
}

export const PLANS: Record<PlanId, Plan> = {
  monthly: { id: 'monthly', label: 'Monthly', amount: 100, months: 1 },
  yearly: { id: 'yearly', label: 'Yearly', amount: 1000, months: 12 },
}

export const EDUCATION_OPTIONS = [
  '10th',
  '12th / Intermediate',
  'Graduate',
  'Post Graduate',
] as const

export const PROFESSION_OPTIONS = [
  'Skilled Worker',
  'Plumber',
  'Carpenter',
  'Electrician',
  'Mason',
  'Painter',
  'Welder',
  'Mechanic',
  'Tailor',
  'Driver',
  'AC / Refrigeration Technician',
  'Cook / Chef',
  'Shopkeeper / Business',
  'Teacher',
  'Imam / Muazzin / Alim',
  'Doctor / Health Worker',
  'Engineer',
  'IT / Software',
  'Accountant',
  'Government Employee',
  'Private Employee',
  'Self Employed',
  'Student',
  'Homemaker',
  'Retired',
  'Other',
] as const

/** Membership IDs look like JAH-2026-0001 */
export const MEMBERSHIP_ID_PREFIX = 'JAH'

/** Largest photo the form accepts. */
export const MAX_PHOTO_MB = 2

export interface MembershipApplication {
  name: string
  gender: Gender
  fatherName: string
  address: string
  masjid: string
  education: string
  profession: string
  /** Filled when profession is "Other" */
  professionOther: string
  plan: PlanId
  /** Data URL of the photo (men only). Women's cards use the hijab icon. */
  photo: string | null
}

export interface Membership {
  id: string
  application: MembershipApplication
  plan: Plan
  paidOn: string // YYYY-MM-DD
  validUntil: string // YYYY-MM-DD
  paymentRef: string
}
