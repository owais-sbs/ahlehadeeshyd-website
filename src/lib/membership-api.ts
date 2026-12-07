// The one place the membership page talks to "the server".
//
// In DEMO_MODE this fakes a successful payment in the browser and saves nothing.
// When the backend is ready, replace the body of submitMembership() with:
//
//   1. POST /api/members              → saves the application + photo, returns memberId
//   2. POST /api/payments/order       → backend creates a gateway order (one-time)
//      or subscription (recurring), returns its id
//   3. Open the gateway checkout (e.g. Razorpay Checkout) with that id
//   4. The gateway calls the backend webhook; the backend verifies the signature,
//      marks the member "Granted" and sets validUntil. NEVER trust the browser
//      to say a payment succeeded.
//   5. GET /api/members/:id           → returns the Membership below
//
// The page only depends on the Membership shape, so it will not need to change.

import {
  DEMO_MODE,
  MEMBERSHIP_ID_PREFIX,
  PLANS,
  type Membership,
  type MembershipApplication,
} from '@/data/membership'

function toIso(date: Date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function addMonths(date: Date, months: number) {
  const result = new Date(date)
  result.setMonth(result.getMonth() + months)
  return result
}

export async function submitMembership(
  application: MembershipApplication
): Promise<Membership> {
  if (!DEMO_MODE) {
    throw new Error('Backend not connected yet: see src/lib/membership-api.ts')
  }

  // Pretend the payment takes a moment
  await new Promise((resolve) => setTimeout(resolve, 1500))

  const plan = PLANS[application.plan]
  const today = new Date()
  const serial = String(Math.floor(Math.random() * 9000) + 1000)

  return {
    id: `${MEMBERSHIP_ID_PREFIX}-${today.getFullYear()}-${serial}`,
    application,
    plan,
    paidOn: toIso(today),
    validUntil: toIso(addMonths(today, plan.months)),
    paymentRef: `DEMO-${Date.now().toString(36).toUpperCase()}`,
  }
}
