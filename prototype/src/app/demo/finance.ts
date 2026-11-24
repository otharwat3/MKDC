import { serviceCatalog } from "./catalog"
import { demoDate, today, type Plan } from "./data"

export type Receipt = {
  id: string
  treatmentId: number
  installmentId?: string
  appointmentId?: number
  date: string
  amount: number
  method: string
}
export type Expense = {
  id: string
  date: string
  amount: number
  category: string
  note: string
}
export type TreatmentRecord = {
  id: number
  patientId: number
  type: string
  status: string
  cost: number
  description: string
  date?: string
  category?: string
  priceKnown?: boolean
  expectedSessions?: number
}
export const categoryFor = (type: string) => serviceCatalog.find(item=>item.type===type)?.category || 'Other'
export const treatmentDate = (t: TreatmentRecord) =>
  t.date ||
  ({
    101: "2026-10-01",
    102: "2026-10-10",
    103: "2026-09-15",
    104: "2026-08-15",
  }[t.id] ??
    today)
export const initialReceipts: Receipt[] = [
  {
    id: "r1",
    treatmentId: 101,
    installmentId: "301-1",
    date: "2026-10-01",
    amount: 10000,
    method: "Cash",
  },
  {
    id: "r2",
    treatmentId: 102,
    installmentId: "302-1",
    date: "2026-10-10",
    amount: 30000,
    method: "Bank transfer",
  },
  {
    id: "r3",
    treatmentId: 102,
    installmentId: "302-2",
    date: "2026-10-22",
    amount: 10000,
    method: "Cash",
  },
  {
    id: "r4",
    treatmentId: 103,
    installmentId: "303-1",
    date: "2026-09-15",
    amount: 60000,
    method: "Bank transfer",
  },
  {
    id: "r5",
    treatmentId: 103,
    installmentId: "303-2",
    date: "2026-10-15",
    amount: 60000,
    method: "Card",
  },
  {
    id: "r6",
    treatmentId: 103,
    installmentId: "303-3",
    date: demoDate,
    amount: 60000,
    method: "Bank transfer",
  },
  {
    id: "r7",
    treatmentId: 104,
    date: "2026-09-20",
    amount: 180000,
    method: "Bank transfer",
  },
]
export const initialExpenses: Expense[] = [
  {
    id: "e1",
    date: "2026-10-01",
    amount: 12000,
    category: "Rent",
    note: "Clinic rent",
  },
  {
    id: "e2",
    date: "2026-10-21",
    amount: 4000,
    category: "Lab fees",
    note: "Lab work",
  },
  {
    id: "e3",
    date: demoDate,
    amount: 2000,
    category: "Materials",
    note: "Treatment supplies",
  },
]
export type Period = "Day" | "Week" | "Month" | "Quarter"
const iso = (date: Date) => date.toISOString().slice(0, 10)
const from = (date: string) => new Date(`${date}T12:00:00Z`)
const shift = (date: string, days: number) => {
  const d = from(date)
  d.setUTCDate(d.getUTCDate() + days)
  return iso(d)
}
export function periodRange(period: Period, asOf: string) {
  const d = from(asOf)
  const start = from(asOf)
  if (period === "Week")
    start.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7))
  if (period === "Month") start.setUTCDate(1)
  if (period === "Quarter") {
    start.setUTCDate(1)
    start.setUTCMonth(Math.floor(d.getUTCMonth() / 3) * 3)
  }
  return { start: iso(start), end: asOf }
}
export function previousRange(period: Period, asOf: string) {
  const d = from(asOf)
  if (period === "Day") return periodRange(period, shift(asOf, -1))
  if (period === "Week") return periodRange(period, shift(asOf, -7))
  const months = period === "Month" ? 1 : 3
  const day = d.getUTCDate()
  d.setUTCDate(1)
  d.setUTCMonth(d.getUTCMonth() - months)
  const last = new Date(
    Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0),
  ).getUTCDate()
  d.setUTCDate(Math.min(day, last))
  return periodRange(period, iso(d))
}
export const inRange = (date: string, range: { start: string; end: string }) =>
  date >= range.start && date <= range.end
export const sumAmounts = (rows: { amount: number }[]) =>
  rows.reduce((sum, row) => sum + Math.round(row.amount * 100), 0) / 100
export function financialSummary(
  receipts: Receipt[],
  expenses: Expense[],
  plans: Plan[],
  asOf: string,
  period: Period,
) {
  const range = periodRange(period, asOf)
  const previous = previousRange(period, asOf)
  const collected = sumAmounts(
    receipts.filter((row) => inRange(row.date, range)),
  )
  const spent = sumAmounts(expenses.filter((row) => inRange(row.date, range)))
  const previousCollected = sumAmounts(
    receipts.filter((row) => inRange(row.date, previous)),
  )
  const monday = from(periodRange("Week", asOf).start)
  monday.setUTCDate(monday.getUTCDate() + 7)
  const nextWeek = { start: iso(monday), end: shift(iso(monday), 6) }
  const month = from(asOf)
  month.setUTCDate(1)
  month.setUTCMonth(month.getUTCMonth() + 1)
  const nextMonth = {
    start: iso(month),
    end: iso(
      new Date(
        Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + 1, 0, 12),
      ),
    ),
  }
  const dues = plans
    .flatMap((plan) =>
      plan.installments.map((item) => {
        const paidAsOf = sumAmounts(
          receipts.filter((r) => r.installmentId === item.id && r.date <= asOf),
        )
        return {
          ...item,
          planId: plan.id,
          treatmentId: plan.treatmentId,
          amount: Math.max(0, Math.round((item.amount - paidAsOf) * 100) / 100),
        }
      }),
    )
    .filter((row) => row.amount > 0)
    .sort((a, b) => a.due.localeCompare(b.due))
  return {
    range,
    previous,
    collected,
    spent,
    net: collected - spent,
    previousCollected,
    nextWeek,
    nextMonth,
    dues,
    outstanding: sumAmounts(dues),
    overdue: sumAmounts(dues.filter((row) => row.due && row.due < asOf)),
    expectedWeek: sumAmounts(dues.filter((row) => inRange(row.due, nextWeek))),
    expectedMonth: sumAmounts(
      dues.filter((row) => inRange(row.due, nextMonth)),
    ),
  }
}
