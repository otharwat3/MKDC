import { today as demoDate } from "./data"
import { useState } from "react"
import { CheckCircle2, CreditCard, RotateCcw } from "lucide-react"
import { Button } from "../components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "../components/ui/dialog"
import { Input } from "../components/ui/input"
import { Label } from "../components/ui/label"
import {
  type Plan,
  type Installment,
  money,
  dateLabel,
  installmentStatus,
  planPaid,
  planTotal,
  planStatus,
} from "./data"

export function Status({ children }: { children: string }) {
  const color = /Cancelled/.test(children) ? "bg-slate-100 text-slate-600 border-slate-200" : /No-show/.test(children) ? "bg-red-50 text-red-700 border-red-200" : /Paid|Completed|Confirmed/.test(children)
    ? "bg-green-50 text-green-700 border-green-200"
    : /Overdue/.test(children)
      ? "bg-red-50 text-red-700 border-red-200"
      : /Pending|Partially/.test(children)
        ? "bg-orange-50 text-orange-700 border-orange-200"
        : "bg-blue-50 text-blue-700 border-blue-200"
  return (
    <span
      className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium whitespace-nowrap ${color}`}
    >
      {children}
    </span>
  )
}

export function PaymentPlan({
  plan,
  update,
  undo,
  canUndo,
}: {
  plan: Plan
  update: (planId: number, installmentId: string, amount: number, date?: string, method?: string) => void
  undo: () => void
  canUndo: boolean
}) {
  const [selected, setSelected] = useState<Installment | null>(null)
  const [amount, setAmount] = useState("")
  const [paymentDate, setPaymentDate] = useState(demoDate)
  const [method, setMethod] = useState("Cash")
  const [error, setError] = useState("")
  const total = planTotal(plan)
  const paid = planPaid(plan)
  const next = plan.installments.find((item) => item.paid < item.amount)
  function open(item: Installment) {
    setSelected(item)
    setAmount(String(item.amount - item.paid))
    setError("")
  }
  if(plan.pricePending) return <div className="rounded-lg border bg-slate-50 p-5 space-y-2"><h2 className="font-semibold">Cash in full · Price pending</h2><p className="text-sm text-slate-500">A cash payment plan is ready. Set the treatment price before recording payment, or edit the arrangement to choose installments.</p></div>
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold">Payment plan #{plan.id}</h2>
          <p className="text-sm text-slate-500 mt-1">
            {plan.mode==='cash'?'Cash in full (one payment)':plan.mode==='per-session'?'Pay per session / visit':plan.mode==='flexible'?'Flexible / after treatment':`${plan.installments.length} scheduled installments`} · All amounts in EGP
          </p>
        </div>
        <Status>{planStatus(plan)}</Status>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          ["Total cost", total, "bg-slate-50"],
          ["Paid amount", paid, "bg-green-50"],
          ["Remaining balance", total - paid, "bg-blue-50"],
        ].map(([label, value, color]) => (
          <div key={String(label)} className={`rounded-xl p-5 ${color}`}>
            <p className="text-sm text-slate-600 mb-2">{label}</p>
            <p className="text-xl font-semibold tabular-nums">
              {money(Number(value))}
            </p>
          </div>
        ))}
      </div>
      <div>
        <div className="flex justify-between text-sm mb-2">
          <span className="text-slate-600">Payment progress</span>
          <span>{Math.round((paid / total) * 100)}% paid</span>
        </div>
        <div
          role="progressbar"
          aria-label="Payment progress"
          aria-valuenow={paid}
          aria-valuemin={0}
          aria-valuemax={total}
          className="h-2 rounded-full bg-slate-100 overflow-hidden"
        >
          <div
            className="h-full bg-blue-600 transition-all"
            style={{ width: `${(paid / total) * 100}%` }}
          />
        </div>
      </div>
      <div
        className={`rounded-lg border p-4 flex items-center gap-3 ${
          next ? "bg-blue-50 border-blue-100" : "bg-green-50 border-green-100"
        }`}
      >
        {next ? (
          <CreditCard className="w-5 h-5 text-blue-600 shrink-0" />
        ) : (
          <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0" />
        )}
        <div className="flex-1 text-sm">
          {next ? (
            <>
              <p className="font-medium">
                {installmentStatus(next) === "Overdue"
                  ? "Overdue installment"
                  : "Next installment"}{" "}
                · {money(next.amount - next.paid)}
              </p>
              <p className="text-slate-600 mt-1">
                {next.due?`Due ${dateLabel(next.due)}`:'No agreed due date'}
                {next.paid > 0 ? ` · ${money(next.paid)} already paid` : ""}
              </p>
            </>
          ) : (
            <>
              <p className="font-medium">Paid in full</p>
              <p className="text-slate-600 mt-1">
                All installments are complete. No remaining balance.
              </p>
            </>
          )}
        </div>
        {next && (
          <Button
            className="bg-blue-600 hover:bg-blue-700"
            onClick={() => open(next)}
          >
            Record payment
          </Button>
        )}
      </div>
      <div className="overflow-x-auto rounded-lg border border-slate-200">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-500">
            <tr>
              {[
                "Installment",
                "Due date",
                "Amount",
                "Paid",
                "Remaining",
                "Status",
                "Action",
              ].map((label) => (
                <th
                  key={label}
                  className="px-4 py-3 font-medium whitespace-nowrap"
                >
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {plan.installments.map((item, index) => (
              <tr key={item.id}>
                <td className="px-4 py-4">
                  {index + 1} of {plan.installments.length}
                </td>
                <td className="px-4 py-4 whitespace-nowrap">
                  {dateLabel(item.due)}
                </td>
                <td className="px-4 py-4 whitespace-nowrap">
                  {money(item.amount)}
                </td>
                <td className="px-4 py-4 whitespace-nowrap">
                  {money(item.paid)}
                </td>
                <td className="px-4 py-4 whitespace-nowrap">
                  {money(item.amount - item.paid)}
                </td>
                <td className="px-4 py-4">
                  <Status>{installmentStatus(item)}</Status>
                </td>
                <td className="px-4 py-4">
                  {item.paid < item.amount ? (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => open(item)}
                    >
                      Record payment
                    </Button>
                  ) : (
                    <span className="flex gap-1 items-center text-green-700">
                      <CheckCircle2 className="w-4 h-4" />
                      Complete
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap justify-between items-center gap-3">
        <p className="text-xs text-slate-500">
          Record money already received. Wait for “All changes saved” before closing.
        </p>
        <Button variant="ghost" size="sm" disabled={!canUndo} onClick={undo}>
          <RotateCcw />
          Undo last payment
        </Button>
      </div>
      <Dialog
        open={!!selected}
        onOpenChange={(open) => {
          if (!open) setSelected(null)
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Record installment payment</DialogTitle>
            <DialogDescription>
              Record money received for this installment.
            </DialogDescription>
          </DialogHeader>
          {selected && (
            <form
              className="space-y-5"
              onSubmit={(event) => {
                event.preventDefault()
                const value = Number(amount)
                const current = plan.installments.find(
                  (item) => item.id === selected.id,
                )!
                const remaining = current.amount - current.paid
                if (
                  !Number.isFinite(value) ||
                  value <= 0 ||
                  value > remaining ||
                  !/^\d+(\.\d{1,2})?$/.test(amount)
                ) {
                  setError(
                    `Enter an amount between EGP 0.01 and ${money(remaining)}, with up to two decimal places.`,
                  )
                  return
                }
                update(plan.id, selected.id, value, paymentDate, method)
                setSelected(null)
              }}
            >
              <div className="p-4 rounded-lg bg-slate-50 text-sm space-y-2">
                <p>Due date: {dateLabel(selected.due)}</p>
                <p>Installment amount: {money(selected.amount)}</p>
                <p className="font-medium">
                  Remaining on installment:{" "}
                  {money(selected.amount - selected.paid)}
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="payment-amount">Payment amount (EGP)</Label>
                <Input
                  autoFocus
                  id="payment-amount"
                  type="number"
                  min="0.01"
                  max={selected.amount - selected.paid}
                  step="0.01"
                  value={amount}
                  onChange={(event) => {
                    setAmount(event.target.value)
                    setError("")
                  }}
                  required
                  aria-describedby="payment-help"
                />
                <p id="payment-help" className="text-xs text-slate-500">
                  Enter the full remaining amount or a smaller partial payment.
                </p>
                {error && (
                  <p role="alert" className="text-sm text-red-600">
                    {error}
                  </p>
                )}
              </div>
              <div className="grid grid-cols-2 gap-4"><Label>Payment date<Input aria-label="Payment date" type="date" required max={demoDate} value={paymentDate} onInput={e => setPaymentDate(e.currentTarget.value)} onChange={e => setPaymentDate(e.target.value)} className="mt-2" /></Label><Label>Payment method<select aria-label="Payment method" value={method} onChange={e=>setMethod(e.target.value)} className="block border rounded-md h-9 w-full px-2 mt-2 text-sm">{['Cash','Bank transfer','Card'].map(x=><option key={x}>{x}</option>)}</select></Label></div>
              <div className="flex justify-end gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setSelected(null)}
                >
                  Cancel
                </Button>
                <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                  Confirm received payment
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
