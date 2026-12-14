const inr = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

/** 1850000 -> "₹18,50,000" */
export function formatINR(amount: number) {
  return inr.format(amount)
}

/** "2026-12-01" -> "1 Dec 2026" */
export function formatDate(isoDate: string) {
  const date = new Date(isoDate + 'T00:00:00')
  if (Number.isNaN(date.getTime())) return isoDate
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}
