import { useState } from "react"
import { ArrowRight, Plus } from "lucide-react"
import { Button } from "../components/ui/button"
import { Card } from "../components/ui/card"
import { Input } from "../components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../components/ui/dialog"
import { patients as seedPatients, money, dateLabel, today as demoDate, type Plan } from "./data"
import {
  categoryFor,
  treatmentDate,
  financialSummary,
  periodRange,
  inRange,
  sumAmounts,
  type Receipt,
  type Expense,
  type Period,
  type TreatmentRecord,
} from "./finance"

import type { ManagerKind } from "./DataManager"

type Props = {
  onManage: (kind: ManagerKind) => void
  patients: typeof seedPatients
  receipts: Receipt[]
  expenses: Expense[]
  plans: Plan[]
  treatments: TreatmentRecord[]
  recordPayment: (
    planId: number,
    installmentId: string,
    amount: number,
    date: string,
    method: string,
  ) => void
  addExpense: (entry: Expense) => void
  addTreatment: (entry: TreatmentRecord) => void
  openPlan: (id: number) => void
}
const selectClass =
  "block w-full h-10 rounded-md border border-slate-200 bg-white px-3 text-sm mt-2"
const periods: Period[] = ["Day", "Week", "Month", "Quarter"]

export function TreatmentDemand({
  treatments,
  receipts,
  range,
  onType,
}: {
  treatments: TreatmentRecord[]
  receipts: Receipt[]
  range?: { start: string; end: string }
  onType?: (type: string) => void
}) {
  const rows = treatments.filter(
    (t) => !range || inRange(treatmentDate(t), range),
  )
  const types = [...new Set(treatments.map((t) => t.type))]
    .map((type) => {
      const matching = rows.filter((t) => t.type === type)
      const selectedReceipts = receipts.filter(
        (r) =>
          treatments.find((t) => t.id === r.treatmentId)?.type === type &&
          (!range || inRange(r.date, range)),
      )
      return {
        type,
        count: matching.length,
        patients: new Set(matching.map((t) => t.patientId)).size,
        value: sumAmounts(matching.filter(t=>t.priceKnown!==false).map((t) => ({ amount: t.cost }))),
        pending:matching.filter(t=>t.priceKnown===false).length,
        collected: sumAmounts(selectedReceipts),
      }
    })
    .sort((a, b) => b.count - a.count || b.collected - a.collected)
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm text-left">
        <thead className="text-slate-500 bg-slate-50">
          <tr>
            {[
              "Treatment / category",
              "New cases",
              "Patients",
              "Treatment value",
              "Collected",
            ].map((x) => (
              <th key={x} className="px-5 py-3 font-medium whitespace-nowrap">
                {x}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {types.map((row, i) => (
            <tr key={row.type}>
              <td className="px-5 py-4">
                <button
                  disabled={!onType}
                  onClick={() => onType?.(row.type)}
                  className={
                    onType
                      ? "text-blue-600 hover:underline text-left"
                      : "text-left"
                  }
                >
                  {row.type}
                </button>
                <p className="text-xs text-slate-500 mt-1">
                  {treatments.find(t=>t.type===row.type)?.category || categoryFor(row.type)}
                  {row.count === types[0]?.count && row.count > 0
                    ? " · Highest demand"
                    : ""}
                </p>
              </td>
              <td className="px-5 py-4 font-medium">{row.count}</td>
              <td className="px-5 py-4">{row.patients}</td>
              <td className="px-5 py-4 whitespace-nowrap">
                {money(row.value)}{row.pending>0&&<p className="text-xs text-slate-500">+ {row.pending} price pending</p>}
              </td>
              <td className="px-5 py-4 whitespace-nowrap">
                {money(row.collected)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {!rows.length && (
        <p className="p-5 text-sm text-slate-500">
          No new treatment cases in this period. Collections may relate to older
          treatments.
        </p>
      )}
    </div>
  )
}

export function AddTreatmentButton({
  patients = seedPatients,
  onAdd,
}: {
  onAdd: (entry: TreatmentRecord) => void
  patients?: typeof seedPatients
}) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button variant="outline" disabled={!patients.length} onClick={() => setOpen(true)}>
        <Plus />
        Add treatment
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add treatment</DialogTitle>
            <DialogDescription>
              A treatment is one case, even when it has several appointments.
              Category is filled automatically.
            </DialogDescription>
          </DialogHeader>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault()
              const f = new FormData(e.currentTarget)
              const type = String(f.get("type"))
              onAdd({
                id: Date.now(),
                patientId: Number(f.get("patient")),
                type,
                status: String(f.get("status")),
                cost: Number(f.get("cost")),
                date: String(f.get("date")),
                category: categoryFor(type),
                description: "Treatment entered in the clinic.",
              })
              setOpen(false)
            }}
          >
            <label className="block text-sm">
              Patient
              <select name="patient" className={selectClass}>
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm">
              Treatment / category
              <Input name="type" list="quick-treatment-types" defaultValue="Teeth Whitening" required className="mt-2"/><datalist id="quick-treatment-types">{['Teeth Whitening','Dental Implant','Clear Aligners'].map(type=><option key={type}>{type}</option>)}</datalist>
            </label>
            <div className="grid grid-cols-2 gap-4">
              <label className="text-sm">
                Treatment date
                <Input
                  name="date"
                  type="date"
                  required
                  defaultValue={demoDate}
                  className="mt-2"
                  max={demoDate}
                />
              </label>
              <label className="text-sm">
                Total cost (EGP)
                <Input
                  name="cost"
                  type="number"
                  min="1"
                  step="0.01"
                  required
                  className="mt-2"
                />
              </label>
            </div>
            <label className="block text-sm">
              Status
              <select name="status" className={selectClass}>
                {["Planned", "In progress", "Completed"].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
            <p className="text-xs text-slate-500">
              Adding a treatment records its value, not a payment. Open the
              treatment to create a payment plan.
            </p>
            <div className="flex justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
              >
                Cancel
              </Button>
              <Button className="bg-blue-600 hover:bg-blue-700">
                Save treatment
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}

export function FinancialDashboard(props: Props) {
  const { receipts, expenses, plans, treatments, openPlan, patients } = props
  const [period, setPeriod] = useState<Period>("Month")
  const [asOf, setAsOf] = useState(demoDate)
  const [entry, setEntry] = useState<"payment" | "expense" | null>(null)
  const [bucket, setBucket] = useState("Overdue")
  const [installmentId, setInstallmentId] = useState("")
  const [error, setError] = useState("")
  const f = financialSummary(receipts, expenses, plans, asOf, period)
  const unplanned = treatments
    .filter(
      (t) =>
        treatmentDate(t) <= asOf && !plans.some((p) => p.treatmentId === t.id),
    )
    .reduce(
      (sum, t) =>
        sum +
        Math.max(
          0,
          t.cost -
            sumAmounts(
              receipts.filter((r) => r.treatmentId === t.id && r.date <= asOf),
            ),
        ),
      0,
    )
  const selectedReceipts = receipts
    .filter((r) => inRange(r.date, f.range))
    .sort((a, b) => b.date.localeCompare(a.date))
  const selectedExpenses = expenses.filter((e) => inRange(e.date, f.range))
  const currentDues = financialSummary(
    receipts,
    expenses,
    plans,
    demoDate,
    period,
  ).dues
  const selectedDue = currentDues.find((d) => d.id === installmentId)
  const txFor = (id: number) => treatments.find((t) => t.id === id)!
  const nameFor = (treatmentId: number) =>
    patients.find((p) => p.id === txFor(treatmentId).patientId)!.name
  const shown = f.dues.filter((d) =>
    bucket === "Overdue"
      ? d.due && d.due < asOf
      : bucket === "Next week"
        ? inRange(d.due, f.nextWeek)
        : bucket === "Next month"
          ? inRange(d.due, f.nextMonth)
          : true,
  )
  const demand = treatments.filter((t) => inRange(treatmentDate(t), f.range))
  const top = [...new Set(demand.map((t) => t.type))]
    .map((type) => ({
      type,
      count: demand.filter((t) => t.type === type).length,
    }))
    .sort((a, b) => b.count - a.count)
  const change = f.collected - f.previousCollected
  const openEntry = (value: "payment" | "expense") => {
    setEntry(value)
    setInstallmentId(currentDues[0]?.id || "")
    setError("")
  }
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <label className="text-xs text-slate-500" htmlFor="report-date">
            Report as of
          </label>
          <Input
            id="report-date"
            aria-label="Report as of"
            type="date"
            value={asOf}
            max={demoDate}
            onInput={(e) => {
              if (e.currentTarget.value && e.currentTarget.value <= demoDate) setAsOf(e.currentTarget.value)
            }}
            onChange={(e) => {
              if (e.target.value && e.target.value <= demoDate)
                setAsOf(e.target.value)
            }}
            className="mt-1 bg-white w-44"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={()=>props.onManage('payments')}>Edit / delete records</Button>
          <AddTreatmentButton patients={patients} onAdd={props.addTreatment} />
          <Button variant="outline" onClick={() => openEntry("expense")}>
            Add expense
          </Button>
          <Button
            className="bg-blue-600 hover:bg-blue-700"
            onClick={() => openEntry("payment")}
          >
            <Plus />
            Record payment
          </Button>
        </div>
      </div>
      <section aria-label="Collected income">
        <h2 className="font-semibold mb-3">Money collected</h2>
        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {periods.map((p) => {
            const range = periodRange(p, asOf)
            const amount = sumAmounts(
              receipts.filter((r) => inRange(r.date, range)),
            )
            return (
              <button
                key={p}
                aria-pressed={period === p}
                onClick={() => setPeriod(p)}
                className={`text-left rounded-xl border p-5 transition-colors ${
                  period === p
                    ? "bg-blue-50 border-blue-300"
                    : "bg-white border-slate-200 hover:border-blue-200"
                }`}
              >
                <p className="text-sm text-slate-500">
                  {p === "Day"
                    ? "Daily"
                    : p === "Week"
                      ? "Weekly"
                      : p === "Month"
                        ? "Monthly"
                        : "Quarterly"}
                </p>
                <p className="text-xl font-semibold mt-2 tabular-nums">
                  {money(amount)}
                </p>
                <p className="text-xs text-slate-500 mt-2">
                  {dateLabel(range.start)}
                  {range.start !== range.end
                    ? ` – ${dateLabel(range.end)}`
                    : ""}
                </p>
              </button>
            )
          })}
        </div>
        <p className="text-xs text-slate-500 mt-3">
          Actual payments received. Week starts Monday; month and quarter totals
          are to date. Click a period for its breakdown.
        </p>
      </section>
      <section aria-label="Expected payments">
        <h2 className="font-semibold mb-3">Money waiting to be collected</h2><p className="text-xs text-slate-500 mb-3">Confirmed prices only. {treatments.filter(t=>t.priceKnown===false).length} treatment(s) await pricing. {money(sumAmounts(f.dues.filter(d=>!d.due)))} has no agreed due date.</p>
        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {[
            {
              label: "Total outstanding",
              value: f.outstanding + unplanned,
              hint: "All unpaid treatment balances",
              key: "All scheduled",
            },
            {
              label: "Overdue",
              value: f.overdue,
              hint: "Past due and still unpaid",
              key: "Overdue",
            },
            {
              label: "Expected next week",
              value: f.expectedWeek,
              hint: `${dateLabel(f.nextWeek.start)} – ${dateLabel(f.nextWeek.end)}`,
              key: "Next week",
            },
            {
              label: "Expected next month",
              value: f.expectedMonth,
              hint: `${dateLabel(f.nextMonth.start)} – ${dateLabel(f.nextMonth.end)}`,
              key: "Next month",
            },
          ].map((item) => (
            <button
              key={item.label}
              onClick={() => setBucket(item.key)}
              className={`p-5 rounded-xl border text-left ${
                item.key === "Overdue"
                  ? "bg-red-50 border-red-100"
                  : "bg-white border-slate-200"
              }`}
            >
              <p className="text-sm text-slate-500">{item.label}</p>
              <p
                className={`text-xl font-semibold mt-2 ${
                  item.key === "Overdue" ? "text-red-700" : ""
                }`}
              >
                {money(item.value)}
              </p>
              <p className="text-xs text-slate-500 mt-2">{item.hint}</p>
            </button>
          ))}
        </div>
        <p className="text-xs text-slate-500 mt-3">
          Expected amounts follow installment due dates and exclude overdue
          balances. Week and month windows can overlap; do not add these cards
          together.
          {unplanned > 0
            ? ` ${money(unplanned)} is outstanding without a payment schedule.`
            : ""}
        </p>
      </section>
      <div className="grid lg:grid-cols-2 gap-5">
        <Card className="gap-0 p-5">
          <h2 className="font-semibold mb-1">{period} cash summary</h2>
          <p className="text-xs text-slate-500 mb-4">
            {dateLabel(f.range.start)} – {dateLabel(f.range.end)}
          </p>
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between">
              <dt>Collected</dt>
              <dd>{money(f.collected)}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Recorded expenses</dt>
              <dd>{money(f.spent)}</dd>
            </div>
            <div className="flex justify-between border-t pt-3 font-semibold">
              <dt>Cash after expenses</dt>
              <dd className={f.net >= 0 ? "text-green-700" : "text-red-700"}>
                {money(f.net)}
              </dd>
            </div>
          </dl>
          <p className="text-xs text-slate-500 mt-4">
            Cash collected minus entered expenses. This is not accounting
            profit.
          </p>
        </Card>
        <Card className="gap-0 p-5">
          <h2 className="font-semibold mb-4">What to focus on</h2>
          <ul className="text-sm text-slate-600 space-y-3">
            <li>
              {f.overdue > 0
                ? `Follow up on ${money(f.overdue)} overdue across ${new Set(f.dues.filter((d) => d.due && d.due < asOf).map((d) => txFor(d.treatmentId).patientId)).size} patient(s). Start with the oldest due date below.`
                : "No overdue installments. Keep upcoming payment dates confirmed."}
            </li>
            <li>
              {top.length
                ? `${top
                    .filter((t) => t.count === top[0].count)
                    .map((t) => t.type)
                    .join(" and ")} ${
                    top.filter((t) => t.count === top[0].count).length > 1
                      ? "share the highest demand"
                      : "has the highest demand"
                  } this period (${top[0].count} case${
                    top[0].count === 1 ? "" : "s"
                  }${
                    top.filter((t) => t.count === top[0].count).length > 1
                      ? " each"
                      : ""
                  }). Use this to plan appointment capacity.`
                : "No new treatment cases in this period. Enter treatments to see demand."}
            </li>
            <li>
              {f.previousCollected > 0
                ? `Collections are ${money(Math.abs(change))} ${
                    change >= 0 ? "higher" : "lower"
                  } than the equivalent previous period (${dateLabel(f.previous.start)} – ${dateLabel(f.previous.end)}).`
                : "No collections in the equivalent previous period to compare."}
            </li>
            <li>
              {unplanned > 0
                ? `Set payment dates for ${money(unplanned)} of unscheduled balances to make your forecast more useful.`
                : `Next week's scheduled collections: ${money(f.expectedWeek)}. Compare this with planned clinic costs before committing cash.`}
            </li>
          </ul>
          <p className="text-xs text-slate-400 mt-4">
            Based on recorded entries. Small samples do not establish a trend.
          </p>
        </Card>
      </div>
      <Card className="gap-0 overflow-hidden">
        <div className="p-5 border-b flex flex-wrap justify-between items-center gap-3">
          <div>
            <h2 className="font-semibold">Payment follow-up</h2>
            <p className="text-xs text-slate-500 mt-1">
              Oldest due date first · Click a row to open its plan
            </p>
          </div>
          <select
            aria-label="Payment follow-up filter"
            value={bucket}
            onChange={(e) => setBucket(e.target.value)}
            className="border rounded-md p-2 text-sm"
          >
            {["Overdue", "Next week", "Next month", "All scheduled"].map(
              (x) => (
                <option key={x}>{x}</option>
              ),
            )}
          </select>
        </div>
        <div className="divide-y">
          {shown.map((d) => (
            <button
              key={d.id}
              onClick={() => openPlan(d.planId)}
              className="w-full p-4 flex flex-wrap items-center gap-4 hover:bg-slate-50 text-left text-sm"
            >
              <div className="flex-1 min-w-40">
                <p className="font-medium">{nameFor(d.treatmentId)}</p>
                <p className="text-slate-500 text-xs mt-1">
                  {txFor(d.treatmentId).type} · Due {dateLabel(d.due)}
                </p>
              </div>
              <span
                className={
                  d.due && d.due < asOf ? "text-red-700 font-medium" : "font-medium"
                }
              >
                {money(d.amount)}
              </span>
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </button>
          ))}
          {!shown.length && (
            <p className="p-6 text-sm text-slate-500">
              No unpaid installments in this window.
            </p>
          )}
        </div>
      </Card>
      <Card className="gap-0 overflow-hidden">
        <div className="p-5 border-b">
          <h2 className="font-semibold">
            Treatment demand · {period.toLowerCase()}
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Cases started in the selected period. Treatment value is not cash
            received.
          </p>
        </div>
        <TreatmentDemand
          treatments={treatments}
          receipts={receipts}
          range={f.range}
        />
      </Card>
      <div className="grid lg:grid-cols-2 gap-5">
        <Card className="gap-0 overflow-hidden">
          <div className="p-5 border-b">
            <h2 className="font-semibold">
              Payments received · {period.toLowerCase()}
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Date, treatment category, and payment method
            </p>
          </div>
          <div className="divide-y">
            {selectedReceipts.map((r) => (
              <div
                key={r.id}
                className="p-4 flex justify-between gap-4 text-sm"
              >
                <div>
                  <p className="font-medium">{nameFor(r.treatmentId)}</p>
                  <p className="text-xs text-slate-500 mt-1">
                    {txFor(r.treatmentId).type} ·{" "}
                    {txFor(r.treatmentId).category || categoryFor(txFor(r.treatmentId).type)}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    {dateLabel(r.date)} · {r.method}
                  </p>
                </div>
                <span className="whitespace-nowrap text-green-700">
                  {money(r.amount)}
                </span>
              </div>
            ))}
            {!selectedReceipts.length && (
              <p className="p-5 text-sm text-slate-500">
                No payments received in this period.
              </p>
            )}
          </div>
        </Card>
        <Card className="gap-0 overflow-hidden">
          <div className="p-5 border-b">
            <h2 className="font-semibold">Expenses · {period.toLowerCase()}</h2>
            <p className="text-xs text-slate-500 mt-1">
              Keep costs categorized to understand cash left
            </p>
          </div>
          <div className="divide-y">
            {selectedExpenses.map((e) => (
              <div
                key={e.id}
                className="p-4 text-sm flex justify-between gap-4"
              >
                <div>
                  <p className="font-medium">{e.category}</p>
                  <p className="text-xs text-slate-500 mt-1">
                    {e.note || "No note"} · {dateLabel(e.date)}
                  </p>
                </div>
                <span className="whitespace-nowrap">{money(e.amount)}</span>
              </div>
            ))}
            {!selectedExpenses.length && (
              <p className="p-5 text-sm text-slate-500">
                No expenses entered in this period.
              </p>
            )}
          </div>
        </Card>
      </div>
      <Dialog
        open={!!entry}
        onOpenChange={(open) => {
          if (!open) setEntry(null)
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {entry === "payment"
                ? "Record payment received"
                : "Add clinic expense"}
            </DialogTitle>
            <DialogDescription>
              {entry === "payment"
                ? "Choose the patient installment, amount, date, and payment method. Totals update immediately."
                : "Enter an expense and choose a category. It will appear in the cash summary."}
            </DialogDescription>
          </DialogHeader>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault()
              const data = new FormData(e.currentTarget)
              const amount = Number(data.get("amount"))
              const date = String(data.get("date"))
              if (!Number.isFinite(amount) || amount <= 0 || date > demoDate) {
                setError(
                  "Enter a positive amount and a date no later than today.",
                )
                return
              }
              if (entry === "payment") {
                if (!selectedDue || amount > selectedDue.amount) {
                  setError(
                    "Choose an unpaid installment and enter no more than its remaining amount.",
                  )
                  return
                }
                props.recordPayment(
                  selectedDue.planId,
                  selectedDue.id,
                  amount,
                  date,
                  String(data.get("method")),
                )
              } else
                props.addExpense({
                  id: crypto.randomUUID(),
                  amount,
                  date,
                  category: String(data.get("category")),
                  note: String(data.get("note")).trim(),
                })
              setEntry(null)
            }}
          >
            {entry === "payment" ? (
              <>
                <label className="block text-sm">
                  Patient / treatment / installment
                  <select
                    required
                    aria-label="Patient installment"
                    value={installmentId}
                    onChange={(e) => {
                      setInstallmentId(e.target.value)
                      setError("")
                    }}
                    className={selectClass}
                  >
                    {currentDues.map((d) => (
                      <option key={d.id} value={d.id}>
                        {nameFor(d.treatmentId)} · {txFor(d.treatmentId).type} ·{" "}
                        {dateLabel(d.due)}
                      </option>
                    ))}
                  </select>
                </label>
                <p className="text-xs text-slate-500">
                  {selectedDue
                    ? `Remaining on installment: ${money(selectedDue.amount)} · ${categoryFor(txFor(selectedDue.treatmentId).type)}`
                    : "No unpaid installments. Add a treatment and create its plan first."}
                </p>
              </>
            ) : (
              <>
                <label className="block text-sm">
                  Expense category
                  <select name="category" className={selectClass}>
                    {[
                      "Materials",
                      "Lab fees",
                      "Rent",
                      "Staff",
                      "Utilities",
                      "Marketing",
                      "Other",
                    ].map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </label>
                <label className="block text-sm">
                  Note (optional)
                  <Input
                    name="note"
                    className="mt-2"
                    placeholder="e.g. Lab invoice"
                  />
                </label>
              </>
            )}
            <div className="grid grid-cols-2 gap-4">
              <label className="text-sm">
                Amount (EGP)
                <Input
                  key={installmentId + String(entry)}
                  name="amount"
                  type="number"
                  min="0.01"
                  max={entry === "payment" ? selectedDue?.amount : undefined}
                  step="0.01"
                  required
                  defaultValue={
                    entry === "payment" ? selectedDue?.amount : undefined
                  }
                  className="mt-2"
                />
              </label>
              <label className="text-sm">
                Date received / paid
                <Input
                  name="date"
                  type="date"
                  max={demoDate}
                  defaultValue={demoDate}
                  required
                  className="mt-2"
                />
              </label>
            </div>
            {entry === "payment" && (
              <label className="block text-sm">
                Payment method
                <select name="method" className={selectClass}>
                  {["Cash", "Bank transfer", "Card"].map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </label>
            )}
            {error && (
              <p role="alert" className="text-red-600 text-sm">
                {error}
              </p>
            )}
            <div className="flex justify-end gap-3">
              <Button
                variant="outline"
                type="button"
                onClick={() => setEntry(null)}
              >
                Cancel
              </Button>
              <Button
                disabled={entry === "payment" && !selectedDue}
                className="bg-blue-600 hover:bg-blue-700"
              >
                {entry === "payment" ? "Save payment" : "Save expense"}
              </Button>
            </div>
            <p className="text-xs text-slate-500">
              Entries are saved to your clinic account.
            </p>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
