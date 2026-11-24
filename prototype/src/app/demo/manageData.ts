import { type Plan } from "./data"
import { type Receipt } from "./finance"
export const roundMoney = (amount: number) => Math.round(amount * 100) / 100
export function syncPlanPayments(plans: Plan[], receipts: Receipt[]): Plan[] {
  return plans.map((plan) => ({
    ...plan,
    installments: plan.installments.map((item) => ({
      ...item,
      paid: roundMoney(
        receipts
          .filter((r) => r.installmentId === item.id)
          .reduce((sum, r) => sum + r.amount, 0),
      ),
    })),
  }))
}
export function allocatePlanReceipts(
  plan: Plan,
  receipts: Receipt[],
): Receipt[] {
  const result = receipts.filter((r) => r.treatmentId !== plan.treatmentId)
  const paid = plan.installments.map(() => 0)
  for (const receipt of receipts
    .filter((r) => r.treatmentId === plan.treatmentId)
    .sort((a, b) => a.date.localeCompare(b.date))) {
    let remaining = receipt.amount
    for (let i = 0; i < plan.installments.length && remaining > 0; i++) {
      const available = roundMoney(plan.installments[i].amount - paid[i])
      const amount = Math.min(remaining, available)
      if (amount > 0) {
        result.push({
          ...receipt,
          id: crypto.randomUUID(),
          amount,
          installmentId: plan.installments[i].id,
        })
        paid[i] = roundMoney(paid[i] + amount)
        remaining = roundMoney(remaining - amount)
      }
    }
    if (remaining > 0)
      throw new Error(
        "Plan total cannot be less than the amount already collected.",
      )
  }
  return result
}
