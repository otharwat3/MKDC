import { RecordPreview } from "./RecordPreview"
import { treatmentCategories } from "./catalog"
import type { AppointmentRecord } from "./data"
import { useState, useEffect } from "react"
import { Button } from "../components/ui/button"
import { Input } from "../components/ui/input"
import { Card } from "../components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../components/ui/dialog"
import {
  patients as seedPatients,
  money,
  dateLabel,
  today as demoDate,
  type Plan,
} from "./data"
import {
  type TreatmentRecord,
  type Receipt,
  type Expense,
  categoryFor,
  sumAmounts,
  treatmentDate,
} from "./finance"
import { roundMoney } from "./manageData"

type Patient = typeof seedPatients[number]
export type TextRecord = { id: string; patientId: number; text: string }
export type ManagerKind = "treatments" | "plans" | "payments" | "expenses" | "notes" | "uploads"
type Props = {
  kind: ManagerKind
  patientId?: number
  initialEditId?: number | string
  onEditorClose?: () => void
  modal?: boolean
  onClose?: () => void
  appointments?: AppointmentRecord[]
  patients: Patient[]
  treatments: TreatmentRecord[]
  plans: Plan[]
  receipts: Receipt[]
  expenses: Expense[]
  notes: TextRecord[]
  uploads: TextRecord[]
  onTab: (kind: ManagerKind) => void
  onSave: (kind: ManagerKind, record: any) => void
  onDelete: (kind: ManagerKind, record: any) => void
  onOpen: (kind: ManagerKind, record: any) => void
}
const selectClass =
  "block w-full mt-2 border border-slate-200 rounded-md h-10 px-3 bg-white text-sm"
const labels: Record<ManagerKind, string> = {
  treatments: "Treatments",
  plans: "Payment plans",
  payments: "Payments",
  expenses: "Expenses",
  notes: "Notes",
  uploads: "Sample uploads",
}
const nextId = (records: { id: number }[], base: number) =>
  Math.max(base, ...records.map((r) => r.id)) + 1
export function DataManager(props: Props) {
  const { kind, patients, treatments, plans, receipts, expenses } = props
  const [viewingId,setViewingId] = useState<string|number|null>(null)
  const [editing, setEditing] = useState<any>(null)
  const [deleting, setDeleting] = useState<any>(null)
  const [error, setError] = useState("")
  const [patientId, setPatientId] = useState(props.patientId || patients[0]?.id)
  const [treatmentId, setTreatmentId] = useState(treatments[0]?.id)
  const [treatmentType, setTreatmentType] = useState("")
  const [treatmentCategory, setTreatmentCategory] = useState("")
  const [installmentId, setInstallmentId] = useState("")
  const [planMode,setPlanMode] = useState<NonNullable<Plan['mode']>>('dated')
  const [schedule, setSchedule] = useState<Plan["installments"]>([])
  const records: any[] =
    kind === "treatments"
      ? treatments
      : kind === "plans"
        ? plans
        : kind === "payments"
          ? receipts
          : kind === "expenses"
            ? expenses
            : kind === "notes"
              ? props.notes
              : props.uploads
  const rows = records.filter(
    (record) =>
      !props.patientId ||
      kind === "expenses" ||
      (kind === "notes" || kind === "uploads"
        ? record.patientId === props.patientId
        : kind === "treatments"
          ? record.patientId === props.patientId
          : treatments.find((t) => t.id === record.treatmentId)?.patientId ===
            props.patientId),
  )
  const tx = (id: number) => treatments.find((t) => t.id === id)
  const name = (id: number) =>
    patients.find((p) => p.id === id)?.name || "Unknown patient"
  const plan = plans.find((p) => p.treatmentId === treatmentId)
  const title = (r: any) =>
    kind === "treatments"
      ? `${name(r.patientId)} · ${r.type}`
      : kind === "plans"
        ? `${name(tx(r.treatmentId)?.patientId || 0)} · ${tx(r.treatmentId)?.type}`
        : kind === "payments"
          ? `${name(tx(r.treatmentId)?.patientId || 0)} · ${money(r.amount)}`
          : kind === "expenses"
            ? `${r.category} · ${money(r.amount)}`
            : `${name(r.patientId)} · ${r.text}`
  function open(record?: any) {
    const entry = record
      ? kind === "treatments"
        ? { ...record, date: treatmentDate(record) }
        : record
      : {}
    const selectedTx =
      record?.treatmentId ||
      treatments.find(
        (t) =>
          (!props.patientId || t.patientId === props.patientId) &&
          (kind !== "plans" || t.priceKnown!==false && t.cost>0 && !plans.some((p) => p.treatmentId === t.id)) && (kind!=='payments' || t.priceKnown!==false && t.cost>sumAmounts(receipts.filter(r=>r.treatmentId===t.id))),
      )?.id
    setPatientId(record?.patientId || props.patientId || patients[0]?.id)
    setTreatmentId(selectedTx)
    setTreatmentType(entry.type || "")
    setTreatmentCategory(entry.category || categoryFor(entry.type || ""))
    setInstallmentId(record?.installmentId || "")
    setError("")
    setSchedule(
      record?.installments
        ? structuredClone(record.installments)
        : [
            {
              id: crypto.randomUUID(),
              due: demoDate,
              amount: tx(selectedTx)?.cost || 0,
              paid: 0,
            },
          ],
    )
    setPlanMode(record?.mode || 'dated')
    setViewingId(null)
    setEditing(entry)
  }
  useEffect(()=>{if(props.initialEditId!==undefined){const record=records.find(r=>r.id===props.initialEditId);if(record)open(record)}},[])
  const editingExisting = editing && editing.id !== undefined
  const visibleTreatments = treatments.filter(t=>!props.patientId || t.patientId===props.patientId)
  const optionsForPayment = visibleTreatments.filter(t=>t.priceKnown!==false && t.cost>0 && (editing?.treatmentId===t.id || t.cost>sumAmounts(receipts.filter(r=>r.treatmentId===t.id))))
  const optionsForPlan = visibleTreatments.filter(
    (t) => t.priceKnown!==false && t.cost>0 && !plans.some((p) => p.treatmentId === t.id && p.id !== editing?.id),
  )
  const recordList = (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {(Object.keys(labels) as ManagerKind[]).filter(item=>item!=='uploads').map((item) => (
          <Button
            key={item}
            variant={kind === item ? "default" : "outline"}
            onClick={() => props.onTab(item)}
            className={kind === item ? "bg-blue-600 hover:bg-blue-700" : ""}
          >
            {labels[item]}
          </Button>
        ))}
      </div>
      <Card className="gap-0 overflow-hidden">
        <div className="p-5 border-b flex flex-wrap justify-between items-center gap-3">
          <div>
            <h2 className="font-semibold">
              Manage {labels[kind].toLowerCase()}
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Add, edit, and delete demo records. Financial totals update
              automatically.
            </p>
          </div>
          <Button
            disabled={
              (kind !== "expenses" && !patients.length) ||
              (kind === "payments" && !optionsForPayment.length) ||
              (kind === "plans" && !optionsForPlan.length)
            }
            className="bg-blue-600 hover:bg-blue-700"
            onClick={() => open()}
          >
            Add{" "}
            {kind === "treatments"
              ? "treatment"
              : kind === "plans"
                ? "payment plan"
                : kind === "payments"
                  ? "payment"
                  : kind === "expenses"
                    ? "expense"
                    : kind === "notes"
                      ? "note"
                      : "sample upload"}
          </Button>
        </div>
        <div className="divide-y divide-slate-100">
          {rows.map((r) => (
            <div key={r.id} className="p-4 flex flex-wrap items-center gap-4">
              <div className="flex-1 min-w-40">
                <p className="text-sm font-medium whitespace-pre-wrap break-words">
                  {title(r)}
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  {kind === "treatments"
                    ? `${r.category || categoryFor(r.type)} · ${r.priceKnown===false?'Price pending':money(r.cost)} · ${props.appointments?.filter(a=>a.services?.some(service=>service.treatmentId===r.id && service.delivered)).length || 0}/${r.expectedSessions || 1} completed · sessions`
                    : kind === "plans"
                      ? `${r.installments.length} installments · ${money(sumAmounts(r.installments))}`
                      : kind === "payments"
                        ? `${dateLabel(r.date)} · ${r.method} · ${tx(r.treatmentId)?.type}`
                        : kind === "expenses"
                          ? `${dateLabel(r.date)} · ${r.note || "No note"}`
                          : "Patient record"}
                </p>
              </div>
              <Button variant="ghost" size="sm" onClick={()=>setViewingId(r.id)}>View</Button>
              <Button variant="outline" size="sm" onClick={() => open(r)}>
                Edit
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="text-red-600 border-red-200"
                onClick={() => setDeleting(r)}
              >
                Delete
              </Button>
            </div>
          ))}
          {!rows.length && (
            <p className="p-6 text-sm text-slate-500">
              No records yet. Add your first entry above.
            </p>
          )}
        </div>
      </Card>
    </div>
  )
  return (<div className="space-y-5">
    {props.modal ? <Dialog open={!editing && !deleting && viewingId===null && props.initialEditId===undefined} onOpenChange={value=>{if(!value)props.onClose?.()}}><DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-5xl"><DialogHeader><DialogTitle>{props.patientId?`${name(props.patientId)} records`:'Manage clinic records'}</DialogTitle><DialogDescription>View or edit records. Closing returns to the same section.</DialogDescription></DialogHeader>{recordList}</DialogContent></Dialog> : recordList}
      <Dialog
        open={editing !== null}
        onOpenChange={(value) => {
          if (!value) { setEditing(null); props.onEditorClose?.() }
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingExisting ? "Edit" : "Add"}{" "}
              {kind === "plans"
                ? "payment plan"
                : kind === "uploads"
                  ? "sample upload"
                  : kind.slice(0, -1)}
            </DialogTitle>
            <DialogDescription>
              {kind === "plans"
                ? "Set any number of installments, dates, and amounts. Their sum becomes the treatment total; existing payments are preserved and allocated to the updated schedule."
                : "Save changes to clinic records. Payment entries track money received by your clinic."}
            </DialogDescription>
          </DialogHeader>
          {editing !== null && (
            <form
              className="space-y-4"
              onSubmit={(event) => {
                event.preventDefault()
                setError("")
                const f = new FormData(event.currentTarget)
                try {
                  let record: any
                  if (kind === "treatments") {
                    const type = String(f.get("type")).trim()
                    if (!type) throw new Error("Enter a treatment type.")
                    if(editing.id && editing.patientId!==patientId && props.appointments?.some(a=>a.services && a.services.length>1 && a.services.some(service=>service.treatmentId===editing.id))) throw new Error('This treatment shares a multi-service appointment. Edit that appointment first before reassigning the treatment.')
                    record = {
                      ...editing,
                      id: editing.id ?? nextId(treatments, 104),
                      patientId,
                      type,
                      category:
                        String(f.get("category")).trim() || categoryFor(type),
                      status: String(f.get("status")),
                      cost: f.get('priceMode')==='pending'?0:Number(f.get('cost')),
                      priceKnown: f.get('priceMode')!=='pending',
                      expectedSessions: Number(f.get('expectedSessions')) || 1,
                      date: String(f.get("date")),
                      description: String(f.get("description")).trim(),
                    }
                    if(record.priceKnown===false && plans.some(p=>p.treatmentId===record.id && p.mode!=='cash')) throw new Error('This treatment already has a plan. Keep its price confirmed or remove the plan first.')
                    if (
                      record.cost <
                      sumAmounts(
                        receipts.filter((r) => r.treatmentId === record.id),
                      )
                    )
                      throw new Error(
                        "Treatment cost cannot be less than payments already collected.",
                      )
                  } else if (kind === "plans") {
                    if (!treatmentId) throw new Error("Choose a treatment.")
                    if (
                      plans.some(
                        (p) =>
                          p.treatmentId === treatmentId && p.id !== editing.id,
                      )
                    )
                      throw new Error(
                        "This treatment already has a plan. Edit its existing plan.",
                      )
                    if (
                      !schedule.length ||
                      schedule.some(
                        (r) =>
                          (planMode==='dated' && !r.due) || !Number.isFinite(r.amount) || r.amount <= 0,
                      )
                    )
                      throw new Error(
                        "Add at least one installment with a date and positive amount.",
                      )
                    if (
                      sumAmounts(schedule) <
                      sumAmounts(
                        receipts.filter((r) => r.treatmentId === treatmentId),
                      )
                    )
                      throw new Error(
                        "The schedule total must cover the amount already collected.",
                      )
                    record = {
                      id: editing.id ?? nextId(plans, 303),
                      treatmentId,
                      mode:planMode,
                      pricePending:false,
                      installments: [...schedule]
                        .sort((a, b) => a.due.localeCompare(b.due))
                        .map((r) => ({
                          ...r,
                          amount: roundMoney(r.amount),
                          paid: 0,
                        })),
                    }
                  } else if (kind === "payments") {
                    if (!treatmentId) throw new Error("Choose a treatment.")
                    const amount = Number(f.get("amount"))
                    const other = receipts.filter((r) => r.id !== editing.id)
                    if (amount <= 0 || !Number.isFinite(amount))
                      throw new Error("Enter a positive amount.")
                    if (
                      roundMoney(
                        sumAmounts(
                          other.filter((r) => r.treatmentId === treatmentId),
                        ) + amount,
                      ) > (tx(treatmentId)?.cost || 0)
                    )
                      throw new Error(
                        "This payment exceeds the treatment balance.",
                      )
                    let selected = plan?.installments.find(
                      (i) => i.id === installmentId,
                    )
                    if (plan && !selected)
                      throw new Error("Choose an installment.")
                    if (
                      selected &&
                      roundMoney(
                        sumAmounts(
                          other.filter((r) => r.installmentId === selected.id),
                        ) + amount,
                      ) > selected.amount
                    )
                      throw new Error(
                        "This amount exceeds the installment balance.",
                      )
                    record = {
                      id: editing.id ?? crypto.randomUUID(),
                      treatmentId,
                      appointmentId: Number(f.get('appointmentId')) || undefined,
                      installmentId: plan ? installmentId : undefined,
                      date: String(f.get("date")),
                      amount,
                      method: String(f.get("method")).trim() || "Cash",
                    }
                  } else if (kind === "expenses") {
                    record = {
                      id: editing.id ?? crypto.randomUUID(),
                      date: String(f.get("date")),
                      amount: Number(f.get("amount")),
                      category: String(f.get("category")).trim() || "Other",
                      note: String(f.get("description")).trim(),
                    }
                  } else {
                    const text = String(f.get("text")).trim()
                    if (!text) throw new Error("Enter some text.")
                    record = { id: editing.id, patientId, text }
                  }
                  props.onSave(kind, record)
                  setEditing(null);props.onEditorClose?.()
                } catch (error) {
                  setError(
                    error instanceof Error
                      ? error.message
                      : "Unable to save changes.",
                  )
                }
              }}
            >
              {["treatments", "notes", "uploads"].includes(kind) && (
                <label className="block text-sm">
                  Patient
                  <select
                    aria-label="Patient"
                    className={selectClass}
                    value={patientId}
                    onChange={(e) => setPatientId(Number(e.target.value))}
                  >
                    {patients.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              {kind === "treatments" && (
                <>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <label className="text-sm">
                      Treatment type
                      <Input
                        name="type"
                        list="treatment-type-options"
                        value={treatmentType}
                        onChange={(event) => {
                          const type = event.currentTarget.value
                          setTreatmentType(type)
                          setTreatmentCategory((current) =>
                            current === categoryFor(treatmentType)
                              ? categoryFor(type)
                              : current,
                          )
                        }}
                        required
                        className="mt-2"
                        placeholder="Choose or type a treatment"
                      />
                      <datalist id="treatment-type-options">
                        {[
                          ...new Set([
                            "Teeth Whitening",
                            "Dental Implant",
                            "Clear Aligners",
                            ...treatments.map((t) => t.type),
                          ]),
                        ].map((type) => (
                          <option key={type}>{type}</option>
                        ))}
                      </datalist>
                    </label>
                    <label className="text-sm">
                      Category
                      <select name="category" value={treatmentCategory} onChange={(event) => setTreatmentCategory(event.currentTarget.value)} className={selectClass}>{treatmentCategories.map(c=><option key={c}>{c}</option>)}</select>
                    </label>
                  </div>
                  <div className="grid grid-cols-2 gap-4"><label className="text-sm">Price status<select name="priceMode" defaultValue={editing.priceKnown===false?'pending':'known'} className={selectClass}><option value="pending">Not determined yet</option><option value="known">Set price (including EGP 0)</option></select></label><label className="text-sm">Expected sessions<Input name="expectedSessions" type="number" min="1" step="1" defaultValue={editing.expectedSessions || 1} className="mt-2"/></label></div><p className="text-xs text-slate-500">Session counts are estimates. You can record fewer or more actual sessions through appointment editing.</p>
                  <div className="grid sm:grid-cols-3 gap-4">
                    <label className="text-sm">
                      Cost (EGP)
                      <Input
                        name="cost"
                        type="number"
                        min="0"
                        step="0.01"
                        defaultValue={editing.cost || 0}
                        className="mt-2"
                      />
                    </label>
                    <label className="text-sm">
                      Treatment date
                      <Input
                        name="date"
                        type="date"
                        defaultValue={editing.date || demoDate}
                        required
                        className="mt-2"
                      />
                    </label>
                    <label className="text-sm">
                      Status
                      <select
                        name="status"
                        defaultValue={editing.status || "Planned"}
                        className={selectClass}
                      >
                        {[
                          "Planned",
                          "In progress",
                          "Completed",
                          "Cancelled",
                        ].map((x) => (
                          <option key={x}>{x}</option>
                        ))}
                      </select>
                    </label>
                  </div>
                  <label className="block text-sm">
                    Description
                    <textarea
                      name="description"
                      defaultValue={editing.description}
                      rows={3}
                      className="w-full block border rounded-md p-3 mt-2 text-sm"
                    />
                  </label>
                  <p className="text-xs text-slate-500">
                    If a plan exists, changing cost adjusts the remaining
                    installment amounts. Changing patient moves linked
                    appointments with this treatment.
                  </p>
                </>
              )}
              {["plans", "payments"].includes(kind) && (
                <label className="block text-sm">
                  Treatment
                  <select
                    aria-label="Treatment"
                    required
                    className={selectClass}
                    value={treatmentId || ""}
                    disabled={kind === "plans" && editingExisting}
                    onChange={(e) => {
                      const id = Number(e.target.value)
                      setTreatmentId(id)
                      setInstallmentId("")
                      if (kind === "plans")
                        setSchedule([
                          {
                            id: crypto.randomUUID(),
                            due: demoDate,
                            amount: tx(id)?.cost || 0,
                            paid: 0,
                          },
                        ])
                    }}
                  >
                    <option value="" disabled>
                      Choose treatment
                    </option>
                    {(kind === "plans" ? optionsForPlan : optionsForPayment).map(
                      (t) => (
                        <option key={t.id} value={t.id}>
                          {name(t.patientId)} · {t.type} · #{t.id}
                        </option>
                      ),
                    )}
                  </select>
                </label>
              )}
              {kind === "plans" && (
                <><label className="block text-sm">Payment arrangement<select aria-label="Payment arrangement" value={planMode} onChange={e=>{const mode=e.target.value as NonNullable<Plan['mode']>;setPlanMode(mode);if(mode==='cash')setSchedule(previous=>[{id:previous[0]?.id || crypto.randomUUID(),due:'',amount:sumAmounts(previous) || tx(treatmentId)?.cost || 0,paid:0}]);else if(mode!=='dated')setSchedule(previous=>previous.map(r=>({...r,due:''})));}} className={selectClass}><option value="cash">Cash in full (one payment)</option><option value="dated">Installments with agreed dates</option><option value="per-session">Pay per session / visit</option><option value="flexible">Flexible / after treatment</option></select></label><p className="text-xs text-slate-500">Cash in full uses one payment amount. Saving the arrangement does not mark it paid; record the cash when received. Undated amounts do not become overdue.</p>
                  <div className="space-y-3">
                    {schedule.map((row, index) => (
                      <div
                        key={row.id}
                        className="grid grid-cols-[1fr_1fr_auto] gap-3 items-end rounded-lg bg-slate-50 p-3"
                      >
                        <label className="text-xs">
                          {planMode==='cash'?'Payment date (optional)':`Due date ${index + 1}`}
                          <Input
                            aria-label={`Due date ${index + 1}`}
                            type="date"
                            required={planMode==='dated'}
                            value={row.due}
                            onInput={(e) => {
                              const due = e.currentTarget.value
                              setSchedule((previous) =>
                                previous.map((r) =>
                                  r.id === row.id ? { ...r, due } : r,
                                ),
                              )
                            }}
                            onChange={(e) => {
                              const due = e.target.value
                              setSchedule((previous) =>
                                previous.map((r) =>
                                  r.id === row.id ? { ...r, due } : r,
                                ),
                              )
                            }}
                            className="mt-2"
                          />
                        </label>
                        <label className="text-xs">
                          {planMode==='cash'?'Full amount (EGP)':`Amount ${index + 1} (EGP)`}
                          <Input
                            aria-label={`Amount ${index + 1} (EGP)`}
                            type="number"
                            min="0.01"
                            step="0.01"
                            required
                            value={row.amount || ""}
                            onChange={(e) => {
                              const amount = Number(e.target.value)
                              setSchedule((previous) =>
                                previous.map((r) =>
                                  r.id === row.id ? { ...r, amount } : r,
                                ),
                              )
                            }}
                            className="mt-2"
                          />
                        </label>
                        <Button
                          disabled={planMode==='cash'}
                          aria-label={`Remove installment ${index + 1}`}
                          type="button"
                          variant="ghost"
                          className="text-red-600"
                          onClick={() =>
                            setSchedule((previous) =>
                              previous.filter((r) => r.id !== row.id),
                            )
                          }
                        >
                          Remove
                        </Button>
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-between items-center">
                    <Button
                      disabled={planMode==='cash'}
                      type="button"
                      variant="outline"
                      onClick={() =>
                        setSchedule((previous) => [
                          ...previous,
                          {
                            id: crypto.randomUUID(),
                            due: demoDate,
                            amount: 0,
                            paid: 0,
                          },
                        ])
                      }
                    >
                      {planMode==='cash'?'Single cash payment':'Add installment'}
                    </Button>
                    <p className="text-sm font-medium">
                      Total: {money(sumAmounts(schedule))}
                    </p>
                  </div>
                </>
              )}
              {kind === "payments" && <label className="block text-sm">Appointment reference (optional)<select name="appointmentId" defaultValue={editing.appointmentId || ''} className={selectClass}><option value="">No appointment reference</option>{props.appointments?.filter(a=>a.patientId===tx(treatmentId)?.patientId).map(a=><option key={a.id} value={a.id}>{dateLabel(a.date)} · {a.reason}</option>)}</select></label>}
            {kind === "payments" && plan && (
                <label className="block text-sm">
                  Installment
                  <select
                    aria-label="Installment"
                    required
                    value={installmentId}
                    className={selectClass}
                    onChange={(e) => setInstallmentId(e.target.value)}
                  >
                    <option value="" disabled>
                      Choose installment
                    </option>
                    {plan.installments.map((i, index) => (
                      <option key={i.id} value={i.id}>
                        {index + 1} · {dateLabel(i.due)} · {money(i.amount)}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              {["payments", "expenses"].includes(kind) && (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <label className="text-sm">
                      Amount (EGP)
                      <Input
                        name="amount"
                        type="number"
                        min="0.01"
                        step="0.01"
                        required
                        defaultValue={editing.amount}
                        className="mt-2"
                      />
                    </label>
                    <label className="text-sm">
                      Date
                      <Input
                        name="date"
                        type="date"
                        max={demoDate}
                        defaultValue={editing.date || demoDate}
                        required
                        className="mt-2"
                      />
                    </label>
                  </div>
                  <label className="block text-sm">
                    {kind === "payments" ? "Payment method" : "Category"}
                    <Input
                      name={kind === "payments" ? "method" : "category"}
                      defaultValue={
                        editing.method ||
                        editing.category ||
                        (kind === "payments" ? "Cash" : "Other")
                      }
                      required
                      className="mt-2"
                      list="finance-categories"
                    />
                    <datalist id="finance-categories">
                      {(kind === "payments"
                        ? ["Cash", "Bank transfer", "Card", "Instapay"]
                        : [
                            "Materials",
                            "Lab fees",
                            "Rent",
                            "Staff",
                            "Utilities",
                            "Marketing",
                            "Other",
                          ]
                      ).map((x) => (
                        <option key={x}>{x}</option>
                      ))}
                    </datalist>
                  </label>
                  {kind === "expenses" && (
                    <label className="block text-sm">
                      Note
                      <Input
                        name="description"
                        defaultValue={editing.note}
                        className="mt-2"
                      />
                    </label>
                  )}
                </>
              )}
              {["notes", "uploads"].includes(kind) && (
                <label className="block text-sm">
                  {kind === "notes" ? "Note text" : "Sample upload name"}
                  <textarea
                    name="text"
                    required
                    defaultValue={editing.text}
                    rows={kind === "notes" ? 4 : 2}
                    className="block w-full rounded-md border p-3 mt-2 text-sm"
                  />
                </label>
              )}
              {error && (
                <p role="alert" className="text-sm text-red-600">
                  {error}
                </p>
              )}
              <div className="flex justify-end gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {setEditing(null);props.onEditorClose?.()}}
                >
                  Cancel
                </Button>
                <Button className="bg-blue-600 hover:bg-blue-700">
                  Save{" "}
                  {kind === "plans"
                    ? "payment plan"
                    : kind === "uploads"
                      ? "sample upload"
                      : kind.slice(0, -1)}
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
      <Dialog
        open={!!deleting}
        onOpenChange={(open) => {
          if (!open) setDeleting(null)
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Delete{" "}
              {kind === "plans"
                ? "payment plan"
                : kind === "uploads"
                  ? "sample upload"
                  : kind.slice(0, -1)}
              ?
            </DialogTitle>
            <DialogDescription>
              {kind === "treatments"
                ? "This removes the treatment and its linked appointments, payment plan, and payment records. Financial totals will change."
                : kind === "plans"
                  ? "The schedule will be removed. Received payments remain recorded against the treatment, and any remaining balance becomes unscheduled."
                  : kind === "payments"
                    ? "The payment will be removed from collected income and its amount will become outstanding again."
                    : "This demo record will be removed."}{" "}
              Refresh restores the original demo.
            </DialogDescription>
          </DialogHeader>
          <p className="text-sm break-words">
            {deleting ? title(deleting) : ""}
          </p>
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setDeleting(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                try {
                  props.onDelete(kind, deleting)
                  setDeleting(null)
                } catch (error) {
                  setError(String(error))
                }
              }}
            >
              Confirm delete
            </Button>
          </div>
        </DialogContent>
      </Dialog>
      <RecordPreview kind={kind} record={records.find(r=>r.id===viewingId)} patients={patients} treatments={treatments} appointments={props.appointments} onClose={()=>setViewingId(null)} onEdit={()=>open(records.find(r=>r.id===viewingId))} onDelete={()=>{const record=records.find(r=>r.id===viewingId);if(record){setViewingId(null);setDeleting(record)}}} onPay={kind==='plans'?()=>props.onOpen(kind,records.find(r=>r.id===viewingId)):undefined}/>
    </div>
  )
}
