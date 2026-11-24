import { useClinicField } from '../backend/ClinicProvider'
import { PatientFiles, purgePatientFiles } from '../backend/PatientFiles'
import { resolveAppointment, reconcileVisitReceipts } from './appointmentWorkflow'
import { useEffect, useState, useRef } from "react"
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  ChevronRight,
  FileText,
  Plus,
  Search,
  Stethoscope,
  Users,
  Wallet,
} from "lucide-react"
import { toast } from "sonner"
import { Button } from "../components/ui/button"
import { Card } from "../components/ui/card"
import { Input } from "../components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../components/ui/dialog"
import { PaymentPlan, Status } from "./PaymentPlan"
import {
  appointmentStatuses,
  appointments as seedAppointments,
  patients as seedPatients,
  treatments,
  initialPlans,
  money,
  dateLabel,
  today as demoDate,
  planPaid,
  planTotal,
  planStatus,
  type Plan,
  type AppointmentRecord,
} from "./data"

type Route = { screen: string; id?: number; tab?: string; returnTo?: { id: number; tab: string } }
function readRoute(): Route {
  const [path, query = ""] = location.hash.replace("#", "").split("?")
  const [screen = "patients", id, tab] = path.split("/")
  const returnPath = new URLSearchParams(query).get('returnTo')?.split('/')
  const returnTo = returnPath?.[0] === 'patients' && Number(returnPath[1]) > 0 ? { id: Number(returnPath[1]), tab: returnPath[2] || 'appointments' } : undefined
  if (screen === 'manage' && id && !Number.isFinite(Number(id))) return { screen, tab: tab || id, returnTo }
  return { screen: screen || "patients", id: id ? Number(id) : undefined, tab, returnTo }
}

const names: Record<string, string> = {
  dashboard: "Dashboard",
  patients: "Patients",
  appointments: "Appointments",
  treatments: "Treatments",
  billing: "Payment Plans",
  manage: "Manage data",
}
export function useDemoRoute() {
  const [route, setRoute] = useState(readRoute)
  useEffect(() => {
    const update = () => setRoute(readRoute())
    window.addEventListener("hashchange", update)
    return () => window.removeEventListener("hashchange", update)
  }, [])
  const navigate = (screen: string, id?: number, tab?: string) => {
    if (id !== undefined && !Number.isFinite(id)) id = undefined
    if(screen === 'manage') { window.dispatchEvent(new CustomEvent('clinic:manage',{detail:{kind:tab || 'treatments',patientId:id}})); return }
    const origin = id && ['appointments','treatments','billing','manage'].includes(screen)
      ? route.screen === 'patients' && route.id ? { id: route.id, tab: route.tab || 'appointments' } : route.returnTo
      : undefined
    const path = tab !== undefined ? `${screen}/${id ?? ''}/${tab}` : id !== undefined ? `${screen}/${id}` : screen
    location.hash = path + (origin ? `?returnTo=${encodeURIComponent(`patients/${origin.id}/${origin.tab}`)}` : '')
  }

  return { route, navigate }
}
import { RecordPreview } from "./RecordPreview"
import { DataManager, type ManagerKind, type TextRecord } from "./DataManager"
import { syncPlanPayments, allocatePlanReceipts, roundMoney } from "./manageData"
import { AppointmentNotes } from "./AppointmentNotes"
import { PatientForm, AppointmentForm } from "./RecordForms"
import { FinancialDashboard, TreatmentDemand, AddTreatmentButton } from './FinancialDashboard'
import { initialReceipts, initialExpenses, sumAmounts, type Receipt, type Expense, type TreatmentRecord, categoryFor } from './finance'

type Navigate = ReturnType<typeof useDemoRoute>["navigate"]
export function ClinicDemo({
  route,
  navigate,
}: {
  route: Route
  navigate: Navigate
}) {
  const [patients, setPatients] = useClinicField('patients')
  const [appointments, setAppointments] = useClinicField('appointments')
  const nextPatientId = useRef(Math.max(0,...patients.map(p => p.id)) + 1)
  const [editingPatient, setEditingPatient] = useState<(typeof seedPatients)[number] | undefined>()
  const [deletePatientOpen, setDeletePatientOpen] = useState(false)
  const [recordPreview,setRecordPreview] = useState<{kind:ManagerKind|'appointments';id:string|number}|null>(null)
  const [managerModal,setManagerModal] = useState<{kind:ManagerKind;patientId?:number;editId?:number|string}|null>(null)
  const [planModalId,setPlanModalId] = useState<number | undefined>()
  useEffect(()=>{ const handler=(event:Event)=>setManagerModal((event as CustomEvent).detail);window.addEventListener('clinic:manage',handler);return ()=>window.removeEventListener('clinic:manage',handler) },[])
  const [patientFormOpen, setPatientFormOpen] = useState(false)
  const [editingAppointment, setEditingAppointment] = useState<(typeof seedAppointments)[number] | undefined>()
  const [deleteAppointmentTarget,setDeleteAppointmentTarget] = useState<(typeof seedAppointments)[number] | null>(null)
  const [deleteRecordTarget,setDeleteRecordTarget] = useState<{kind:ManagerKind;record:any}|null>(null)
  const [appointmentFormOpen, setAppointmentFormOpen] = useState(false)
  const [appointmentPatient, setAppointmentPatient] = useState<number | undefined>()
  const [rawPlans, setPlans] = useClinicField('rawPlans')
  const [history, setHistory] = useState<{
    planId: number;
    installmentId: string;
    previousPaid: number;
    receiptId: string;
  }[]>([])
  const [receipts, setReceipts] = useClinicField('receipts')
  const [expenses, setExpenses] = useClinicField('expenses')
  const [query, setQuery] = useState("")
  const [filter, setFilter] = useState("All")
  const [notes, setNotes] = useClinicField('notes')
  const [draft, setDraft] = useState("")
  const [uploads, setUploads] = useClinicField('uploads')
  const [addingTreatment, setAddingTreatment] = useState(false)
  const [treatmentRecords, setTreatmentRecords] = useClinicField('treatmentRecords')
  const [extraTreatments, setExtraTreatments] = useClinicField('extraTreatments')
  const plans = syncPlanPayments(rawPlans, receipts)
  const allTreatments = [...treatmentRecords, ...extraTreatments].filter(t => patients.some(p => p.id === t.patientId))
  useEffect(() => {
    setQuery("")
    setFilter("All")
    setDraft("")
    setAddingTreatment(false)
    document.querySelector("main")?.scrollTo(0, 0)
  }, [route.screen, route.id])
  const noteRecords: TextRecord[] = patients.flatMap(p => [
    ...(p.note && p.note !== 'No patient notes added yet.' ? [{ id: `note:${p.id}:base`, patientId:p.id, text:p.note }] : []),
    ...(notes[p.id] || []).map((text,index) => ({id:`note:${p.id}:${index}`,patientId:p.id,text})),
  ])
  const uploadRecords: TextRecord[] = patients.flatMap(p => [
    ...(p.upload ? [{id:`upload:${p.id}:base`,patientId:p.id,text:p.upload}] : []),
    ...(uploads[p.id] || []).map((text,index) => ({id:`upload:${p.id}:${index}`,patientId:p.id,text})),
  ])
  const updateTextRecord = (kind: ManagerKind, old: TextRecord | undefined, entry?: TextRecord) => {
    const isNote = kind === 'notes'
    const collection = structuredClone(isNote ? notes : uploads)
    if(old && entry && old.patientId===entry.patientId) {
      const position=old.id.split(':')[2]
      if(position==='base') setPatients(previous=>previous.map(p=>p.id===old.patientId?{...p,[isNote?'note':'upload']:entry.text}:p))
      else { collection[old.patientId][Number(position)]=entry.text;if(isNote)setNotes(collection);else setUploads(collection) }
      return
    }
    if(old) {
      const position = old.id.split(':')[2]
      if(position === 'base') setPatients(previous => previous.map(p => p.id === old.patientId ? {...p,[isNote ? 'note' : 'upload']:''} : p))
      else collection[old.patientId] = (collection[old.patientId] || []).filter((_,index) => index !== Number(position))
    }
    if(entry) collection[entry.patientId] = [...(collection[entry.patientId] || []),entry.text]
    if(isNote) setNotes(collection); else setUploads(collection)
  }
  const saveManagedRecord = (kind:ManagerKind, entry:any, silent = false) => {
    if(kind === 'treatments') {
      const linked = plans.find(p => p.treatmentId === entry.id)
      if(linked?.mode==='cash') setPlans(previous=>previous.map(p=>p.id===linked.id?{...p,pricePending:entry.priceKnown===false,installments:[{...p.installments[0],amount:entry.priceKnown===false?0:entry.cost}]}:p))
      else if(linked && entry.cost === 0) setPlans(previous=>previous.filter(p=>p.id!==linked.id))
      else if(linked) {
        const schedule = structuredClone(linked.installments)
        let delta = roundMoney(entry.cost - sumAmounts(schedule))
        if(delta >= 0) schedule[schedule.length-1].amount = roundMoney(schedule[schedule.length-1].amount+delta)
        else for(let i=schedule.length-1;i>=0 && delta<0;i--) { const reduction=Math.min(schedule[i].amount-schedule[i].paid,-delta);schedule[i].amount=roundMoney(schedule[i].amount-reduction);delta=roundMoney(delta+reduction) }
        setPlans(previous => previous.map(p=>p.id===linked.id?{...p,installments:schedule.filter(r=>r.amount>0)}:p))
      }
      setTreatmentRecords(previous => [...previous.filter(t=>t.id!==entry.id),entry])
      setExtraTreatments(previous => previous.filter(t=>t.id!==entry.id))
      setAppointments(previous=>previous.map(a=>a.services?.some(service=>service.treatmentId===entry.id) || a.treatmentId===entry.id ? {...a,patientId:entry.patientId,services:a.services?.map(service=>service.treatmentId===entry.id?{...service,type:entry.type,category:entry.category || categoryFor(entry.type),priceKnown:entry.priceKnown!==false,cost:entry.cost}:service)}:a))
    } else if(kind === 'plans') {
      const allocated=allocatePlanReceipts(entry,receipts)
      const total=sumAmounts(entry.installments)
      setTreatmentRecords(previous => [...previous.filter(t=>t.id!==entry.treatmentId),{...allTreatments.find(t=>t.id===entry.treatmentId)!,cost:total}])
      setExtraTreatments(previous=>previous.filter(t=>t.id!==entry.treatmentId))
      setPlans(previous=>[...previous.filter(p=>p.id!==entry.id),entry])
      setReceipts(allocated)
    } else if(kind === 'payments') setReceipts(previous=>[...previous.filter(r=>r.id!==entry.id),entry])
    else if(kind === 'expenses') setExpenses(previous=>[...previous.filter(r=>r.id!==entry.id),entry])
    else updateTextRecord(kind,(kind==='notes'?noteRecords:uploadRecords).find(r=>r.id===entry.id),entry)
    setHistory([])
    if(!silent) toast.success('Record saved. Linked totals updated.')
  }
  const deleteManagedRecord = (kind:ManagerKind, entry:any) => {
    if(kind==='treatments') {
      setTreatmentRecords(previous=>previous.filter(t=>t.id!==entry.id));setExtraTreatments(previous=>previous.filter(t=>t.id!==entry.id));setAppointments(previous=>previous.map(a=>{const services=a.services?.filter(service=>service.treatmentId!==entry.id);return services?.length?{...a,services,treatmentId:services[0].treatmentId}:a.services?null:a.treatmentId===entry.id?null:a}).filter((a):a is typeof appointments[number]=>a!==null));setPlans(previous=>previous.filter(p=>p.treatmentId!==entry.id));setReceipts(previous=>previous.filter(r=>r.treatmentId!==entry.id))
    } else if(kind==='plans') {
      setPlans(previous=>previous.filter(p=>p.id!==entry.id));setReceipts(previous=>previous.map(r=>r.treatmentId===entry.treatmentId?{...r,installmentId:undefined}:r))
    } else if(kind==='payments') setReceipts(previous=>previous.filter(r=>r.id!==entry.id))
    else if(kind==='expenses') setExpenses(previous=>previous.filter(r=>r.id!==entry.id))
    else updateTextRecord(kind,entry)
    setHistory([]);toast.success('Record deleted. Linked totals updated.')
  }
  const previewRecords = recordPreview?.kind==='appointments'?appointments:recordPreview?.kind==='treatments'?allTreatments:recordPreview?.kind==='plans'?plans:recordPreview?.kind==='payments'?receipts:recordPreview?.kind==='expenses'?expenses:recordPreview?.kind==='notes'?noteRecords:uploadRecords
  const viewedRecord:any = previewRecords.find(record=>record.id===recordPreview?.id)
  const patient = patients.find((item) => item.id === route.id)
  const treatment = allTreatments.find((item) => item.id === route.id)
  const appointment = appointments.find((item) => item.id === route.id)
  const plan = plans.find((item) => item.id === route.id)
  const deleteSelectedPatient = async () => {
    if(patient){try{await purgePatientFiles(patient.id)}catch(e){toast.error(e instanceof Error?e.message:String(e));return}}
    if(!patient)return; const ids=new Set(allTreatments.filter(t=>t.patientId===patient.id).map(t=>t.id)); const planIds=new Set(plans.filter(p=>ids.has(p.treatmentId)).map(p=>p.id)); setPatients(previous=>previous.filter(p=>p.id!==patient.id)); setAppointments(previous=>previous.filter(a=>a.patientId!==patient.id)); setTreatmentRecords(previous=>previous.filter(t=>t.patientId!==patient.id));setExtraTreatments(previous=>previous.filter(t=>t.patientId!==patient.id)); setPlans(previous=>previous.filter(p=>!ids.has(p.treatmentId))); setReceipts(previous=>previous.filter(r=>!ids.has(r.treatmentId))); setHistory(previous=>previous.filter(h=>!planIds.has(h.planId))); setNotes(previous=>{const updated={...previous};delete updated[patient.id];return updated}); setUploads(previous=>{const updated={...previous};delete updated[patient.id];return updated}); setDeletePatientOpen(false); toast.success('Patient and linked records removed.'); navigate('patients');
  }
  const patientFor = (id: number) => patients.find((item) => item.id === id)!
  const treatmentFor = (id: number) =>
    allTreatments.find((item) => item.id === id)!
  const patientPlans = (id: number) =>
    plans.filter((item) => treatmentFor(item.treatmentId).patientId === id)
  const balance = (id: number) =>
    patientPlans(id).reduce(
      (sum, item) => sum + planTotal(item) - planPaid(item),
      0,
    ) + allTreatments.filter(t => t.patientId === id && !plans.some(p => p.treatmentId === t.id)).reduce((sum, t) => sum + Math.max(0, t.cost - sumAmounts(receipts.filter(r => r.treatmentId === t.id))), 0)
  const match = (text: string) =>
    text.toLowerCase().includes(query.toLowerCase())
  const pay = (planId: number, installmentId: string, amount: number, date = demoDate, method = "Cash") => {
    const installment = plans.find(item => item.id === planId)?.installments.find(item => item.id === installmentId)
    if (!installment || amount <= 0 || amount > installment.amount - installment.paid) return
    const receiptId = crypto.randomUUID()
    setReceipts(previous => [...previous, { id: receiptId, treatmentId: plans.find(item => item.id === planId)!.treatmentId, installmentId, amount, date, method }])
    setHistory((previous) => [
      ...previous,
      { planId, installmentId, previousPaid: installment.paid, receiptId },
    ])
    setPlans((previous) =>
      previous.map((item) =>
        item.id === planId
          ? {
              ...item,
              installments: item.installments.map((row) =>
                row.id === installmentId
                  ? {
                      ...row,
                      paid: Math.round((row.paid + amount) * 100) / 100,
                    }
                  : row,
              ),
            }
          : item,
      ),
    )
    toast.success(`${money(amount)} payment entered. Balances updated.`)
  }
  const undo = () => {
    const last = history.at(-1)
    if (last) {
      setPlans(previous => previous.map(plan => plan.id === last.planId ? {
        ...plan,
        installments: plan.installments.map(item => item.id === last.installmentId ? { ...item, paid: last.previousPaid } : item),
      } : plan))
      setReceipts(previous => previous.filter(item => item.id !== last.receiptId))
      setHistory((previous) => previous.slice(0, -1))
      toast.success("Last payment entry undone.")
    }
  }
  const back = (screen: string) => (
    <Button
      variant="ghost"
      className="-ml-3 text-slate-500"
      onClick={() => route.returnTo ? navigate('patients', route.returnTo.id, route.returnTo.tab) : navigate(screen)}
    >
      <ArrowLeft />
      {route.returnTo ? 'Back to patient profile' : `Back to ${names[screen].toLowerCase()}`}
    </Button>
  )
  const patientLink = (id: number) => (
    <button
      className="text-blue-600 hover:underline font-medium text-left"
      onClick={() => navigate("patients", id)}
    >
      {patientFor(id).name}
      <ArrowRight className="inline w-3 h-3 ml-2" />
    </button>
  )
  const stats = (items: [string, string | number][]) => (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {items.map(([label, value]) => (
        <div
          key={label}
          className="p-5 rounded-xl bg-slate-50 border border-slate-100"
        >
          <p className="text-sm text-slate-500 mb-2">{label}</p>
          <p className="text-xl font-semibold">{value}</p>
        </div>
      ))}
    </div>
  )
  const appointmentRows = (rows: typeof appointments) => (
    <div className="divide-y divide-slate-100">{rows.map(item=><div key={item.id} className="flex flex-wrap items-center gap-4 p-4 hover:bg-slate-50"><Calendar className="w-5 h-5 text-blue-600 shrink-0"/><div className="flex-1 min-w-40"><p className="font-medium">{item.reason}</p><p className="text-sm text-slate-500 mt-1">{patientFor(item.patientId).name} · {dateLabel(item.date)} · {item.time}</p><p className="text-xs text-slate-500 mt-1">{item.services?.map(service=>`${service.type} · ${service.delivered?'Session provided':'Session planned'} · ${service.priceKnown?`Treatment total ${money(service.cost)}`:'Price pending'}`).join(' · ') || treatmentFor(item.treatmentId)?.type}</p></div><Button variant="ghost" size="sm" aria-label={`View ${item.reason}`} onClick={()=>setRecordPreview({kind:'appointments',id:item.id})}>View</Button><Button variant="outline" size="sm" aria-label={`Edit ${item.reason}`} onClick={()=>{setEditingAppointment(item);setAppointmentFormOpen(true)}}>Edit</Button><Button variant="ghost" size="sm" className="text-red-600" aria-label={`Delete ${item.reason}`} onClick={()=>setDeleteAppointmentTarget(item)}>Delete</Button></div>)}{!rows.length&&<p className="p-5 text-sm text-slate-500">No appointments yet. Add a visit above.</p>}</div>
  )
  const treatmentRows = (rows: TreatmentRecord[]) => (
    <div className="divide-y divide-slate-100">
      {rows.map((item) => (
        <button
          key={item.id}
          onClick={() => route.screen==='patients' ? setRecordPreview({kind:'treatments',id:item.id}) : navigate("treatments",item.id)}
          className="w-full flex flex-wrap items-center gap-4 p-5 text-left hover:bg-slate-50"
        >
          <div className="rounded-lg bg-purple-50 p-3">
            <Stethoscope className="w-5 h-5 text-purple-600" />
          </div>
          <div className="flex-1 min-w-40">
            <p className="font-medium">{item.type}</p>
            <p className="text-sm text-slate-500 mt-1">
              {patientFor(item.patientId).name} · {appointments.filter(a=>a.services?.some(service=>service.treatmentId===item.id && service.delivered)).length}/{item.expectedSessions || 1} completed · sessions
            </p>
          </div>
          <Status>{item.status}</Status>
          <span className="font-medium tabular-nums">{item.priceKnown===false?'Price pending':money(item.cost)}</span>
          <ChevronRight className="w-4 h-4 text-slate-400" />
        </button>
      ))}
    </div>
  )
  const planRows = (rows: Plan[]) => (
    <div className="divide-y divide-slate-100">
      {rows.map((item) => {
        const tx = treatmentFor(item.treatmentId)
        return (
          <button
            key={item.id}
            onClick={() => route.screen==='patients' ? setRecordPreview({kind:'plans',id:item.id}) : navigate("billing",item.id)}
            className="w-full p-5 text-left hover:bg-slate-50"
          >
            <div className="flex flex-wrap items-center gap-4">
              <div className="rounded-lg bg-blue-50 p-3">
                <Wallet className="w-5 h-5 text-blue-600" />
              </div>
              <div className="flex-1">
                <p className="font-medium">{tx.type}</p>
                <p className="text-sm text-slate-500 mt-1">
                  {patientFor(tx.patientId).name} · Plan #{item.id}
                </p>
              </div>
              <Status>{planStatus(item)}</Status>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </div>
            <div className="grid grid-cols-3 gap-4 mt-5 text-sm">
              <div>
                <p className="text-slate-500 mb-1">Total cost</p>
                <p>{money(planTotal(item))}</p>
              </div>
              <div>
                <p className="text-slate-500 mb-1">Paid amount</p>
                <p className="text-green-700">{money(planPaid(item))}</p>
              </div>
              <div>
                <p className="text-slate-500 mb-1">Remaining balance</p>
                <p className="font-medium">
                  {money(planTotal(item) - planPaid(item))}
                </p>
              </div>
            </div>
          </button>
        )
      })}
    </div>
  )
  const toolbar = (placeholder: string, options: string[] = []) => (
    <div className="p-5 border-b border-slate-200 flex flex-wrap gap-3">
      <div className="relative flex-1 min-w-48">
        <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
        <Input
          aria-label="Search records"
          placeholder={placeholder}
          className="pl-10 bg-slate-50"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>
      {options.length > 0 && (
        <select
          aria-label="Filter by status"
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
          className="rounded-md border border-slate-200 px-3 text-sm bg-white h-9"
        >
          {["All", ...options].map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
      )}
    </div>
  )
  let title = names[route.screen] || "Dashboard"
  let subtitle = "Manage connected patient care in one place."
  let content
  if (route.screen === "patients" && patient) {
    title = patient.name
    subtitle = `Patient #${String(patient.id).padStart(5, "0")} · ${patient.age} years · ${patient.phone}`
    const txs = allTreatments.filter((item) => item.patientId === patient.id)
    content = (
      <>
        {back("patients")}
        <Card className="gap-0 p-6 space-y-6">
          <div className="flex items-center gap-4">
            <div
              className={`w-14 h-14 rounded-full flex items-center justify-center text-lg ${patient.color}`}
            >
              {patient.initials}
            </div>
            <div>
              <h2 className="font-medium">Patient information</h2>
              <p className="text-sm text-slate-500 mt-1 break-all">
                {patient.email}
              </p>
            </div>
          </div>
          {stats([
            [
              "Appointments",
              appointments.filter((item) => item.patientId === patient.id)
                .length,
            ],
            ["Treatments", txs.length],
            ["Confirmed balance", money(balance(patient.id))],
          ])}
          {txs.some(t=>t.priceKnown===false)&&<p className="text-sm text-orange-700">{txs.filter(t=>t.priceKnown===false).length} treatment(s) still await pricing and are excluded from the confirmed balance.</p>}
          <Tabs
            value={route.tab || "appointments"}
            onValueChange={(tab) => navigate("patients", patient.id, tab)}
          >
            <TabsList className="flex flex-wrap h-auto w-full justify-start gap-1 p-1">
              {[
                "appointments",
                "treatments",
                "notes",
                "uploads",
                "payment-plans",
              ].map((tab) => (
                <TabsTrigger className="capitalize" key={tab} value={tab}>
                  {tab.replace("-", " ")}
                </TabsTrigger>
              ))}
            </TabsList>
            <TabsContent value="appointments" className="mt-5">
              <div className="flex justify-between items-center gap-3 mb-2"><h3 className="font-medium">Appointments</h3><Button variant="outline" onClick={() => { setEditingAppointment(undefined); setAppointmentPatient(patient.id); setAppointmentFormOpen(true) }}><Plus />Add appointment</Button></div>
              {appointmentRows(
                appointments.filter((item) => item.patientId === patient.id),
              )}
            </TabsContent>
            <TabsContent value="treatments" className="mt-5">
              <div className="flex justify-between items-center mb-2">
                <h3 className="font-medium">Treatments ({txs.length}) · {txs.filter(t=>t.status==='Completed').length} completed</h3><Button variant="outline" onClick={()=>navigate('manage',patient.id,'treatments')}>Manage treatments</Button>
                <Button
                  variant="outline"
                  onClick={() => setAddingTreatment(true)}
                >
                  <Plus />
                  Add treatment
                </Button>
              </div>
              {treatmentRows(txs)}
            </TabsContent>
            <TabsContent value="notes" className="mt-5 space-y-4">
              <div className="flex items-center justify-between gap-3"><h3 className="font-medium">Patient notes</h3><Button variant="outline" onClick={()=>navigate('manage',patient.id,'notes')}>Browse notes</Button></div>
              {noteRecords.filter(record=>record.patientId===patient.id).map(
                ({text:note,id}, index) => (
                  <div
                    key={index}
                    className="border border-slate-200 rounded-lg p-4"
                  >
                    <p className="text-sm whitespace-pre-wrap">{note}</p><Button variant="ghost" size="sm" className="mt-2" onClick={()=>setRecordPreview({kind:'notes',id})}>View note</Button>
                    <p className="text-xs text-slate-400 mt-3">
                      Patient note
                    </p>
                  </div>
                ),
              )}
              <form
                onSubmit={(event) => {
                  event.preventDefault()
                  if (!draft.trim()) return
                  setNotes((previous) => ({
                    ...previous,
                    [patient.id]: [
                      ...(previous[patient.id] || []),
                      draft.trim(),
                    ],
                  }))
                  setDraft("")
                  toast.success("Note added.")
                }}
                className="space-y-3"
              >
                <label htmlFor="note" className="text-sm font-medium">
                  Add a note
                </label>
                <textarea
                  id="note"
                  className="block w-full border border-slate-200 rounded-lg p-3 text-sm"
                  rows={3}
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  placeholder="Write a patient note…"
                  required
                />
                <Button
                  className="bg-blue-600 hover:bg-blue-700"
                  disabled={!draft.trim()}
                >
                  Save note
                </Button>
              </form>
            </TabsContent>
            <TabsContent value="uploads" className="mt-5"><PatientFiles key={patient.id} patientId={patient.id}/></TabsContent>
            <TabsContent value="payment-plans" className="mt-5">
              <div className="flex items-center justify-between gap-3 mb-2"><h3 className="font-medium">Payment plans</h3><Button variant="outline" onClick={()=>navigate('manage',patient.id,'plans')}>Manage plans</Button></div>
              {planRows(patientPlans(patient.id))}
            </TabsContent>
          </Tabs>
        </Card>
        <Dialog open={addingTreatment} onOpenChange={setAddingTreatment}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add treatment for {patient.name}</DialogTitle>
              <DialogDescription>
                Create another treatment for this patient.
              </DialogDescription>
            </DialogHeader>
            <form
              className="space-y-4"
              onSubmit={(event) => {
                event.preventDefault()
                const form = new FormData(event.currentTarget)
                const type = String(form.get("type"))
                const cost = Number(form.get("cost"))
                if (!cost || cost < 1) return
                const id = Math.max(104,...allTreatments.map(t=>t.id)) + 1
                setExtraTreatments((previous) => [
                  ...previous,
                  {
                    id,
                    patientId: patient.id,
                    type,
                    status: "Planned",
                    cost,
                    description: "Additional treatment.",
                    date: demoDate,
                  },
                ])
                setAddingTreatment(false)
                toast.success("Treatment added.")
              }}
            >
              <label className="block text-sm space-y-2">
                Treatment type
                <Input name="type" list="profile-treatment-types" defaultValue="Teeth Whitening" required /><datalist id="profile-treatment-types">{['Teeth Whitening','Dental Implant','Clear Aligners'].map(type=><option key={type}>{type}</option>)}</datalist>
              </label>
              <label className="block text-sm space-y-2">
                Cost (EGP)
                <Input
                  name="cost"
                  type="number"
                  min="1"
                  step="1"
                  required
                  defaultValue="30000"
                />
              </label>
              <div className="flex justify-end gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setAddingTreatment(false)}
                >
                  Cancel
                </Button>
                <Button className="bg-blue-600 hover:bg-blue-700">
                  Add treatment
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </>
    )
  } else if (route.screen === "appointments" && appointment) {
    title = appointment.reason
    subtitle = `Appointment #${appointment.id} · Dr. Ayesha Khan`
    content = (
      <>
        {back("appointments")}
        <Card className="gap-0 p-6 space-y-6">
          <div className="flex justify-between">
            <h2 className="text-lg font-semibold">Appointment details</h2>

          </div>
          {stats([
            ["Date", dateLabel(appointment.date)],
            ["Time", appointment.time],
            ["Actual time spent", appointment.duration || "Not recorded"],
          ])}
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="p-5 border rounded-lg space-y-2">
              <p className="text-sm text-slate-500">Patient</p>
              {patientLink(appointment.patientId)}
            </div>
            <button
              className="p-5 border rounded-lg text-left hover:bg-blue-50 space-y-2"
              onClick={() => navigate("treatments", appointment.treatmentId)}
            >
              <p className="text-sm text-slate-500">Linked treatment</p>
              <p className="text-blue-600 font-medium">
                {treatmentFor(appointment.treatmentId).type}{" "}
                <ArrowRight className="inline w-4 h-4 ml-2" />
              </p>
            </button>
          </div>
          <AppointmentNotes key={appointment.id} note={appointment.note} onSave={note => { setAppointments(previous => previous.map(item => item.id === appointment.id ? {...item, note} : item)); toast.success(note ? 'Appointment notes saved.' : 'Appointment notes cleared.'); }} />
        </Card>
      </>
    )
  } else if (route.screen === "treatments" && treatment) {
    title = treatment.type
    subtitle = `Treatment #${treatment.id} · ${patientFor(treatment.patientId).name}`
    const linkedPlan = plans.find((item) => item.treatmentId === treatment.id)
    content = (
      <>
        {back("treatments")}
        <Card className="gap-0 p-6 space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold">Treatment details</h2>
            <Status>{treatment.status}</Status>
          </div>
          <p className="text-sm text-slate-600">{treatment.description}</p>
          {stats([
            ["Treatment type", treatment.type],
            ["Total cost", money(treatment.cost)],
            ["Doctor", "Dr. Ayesha Khan"],
          ])}
          <div className="p-5 rounded-lg border space-y-2">
            <p className="text-sm text-slate-500">Patient</p>
            {patientLink(treatment.patientId)}
          </div>
          <div>
            <h3 className="font-medium mb-3">Payment plan</h3>
            {linkedPlan ? (
              planRows([linkedPlan])
            ) : (
              <div className="bg-slate-50 border rounded-lg p-5 space-y-3">
                <p className="text-sm text-slate-600">
                  {treatment.status === "Completed"
                    ? "No installment plan. Review payments to confirm the remaining balance."
                    : "No payment plan linked yet."}
                </p>
                <Button variant="outline" onClick={()=>navigate('manage',treatment.patientId,'plans')}>Create flexible payment plan</Button>
              </div>
            )}
          </div>
          <div>
            <h3 className="font-medium mb-2">Linked appointments</h3>
            {appointments.some((item) => (item.treatmentId === treatment.id || item.services?.some(service=>service.treatmentId===treatment.id))) ? (
              appointmentRows(
                appointments.filter(
                  (item) => (item.treatmentId === treatment.id || item.services?.some(service=>service.treatmentId===treatment.id)),
                ),
              )
            ) : (
              <p className="text-sm text-slate-500">
                No appointments scheduled for this treatment yet.
              </p>
            )}
          </div>
        </Card>
      </>
    )
  } else if (route.screen === "billing" && plan) {
    const tx = treatmentFor(plan.treatmentId)
    title = `${tx.type} payment plan`
    subtitle = `${patientFor(tx.patientId).name} · Plan #${plan.id}`
    content = (
      <>
        {back("billing")}
        <Card className="gap-0 p-6 space-y-6">
          <div className="flex flex-wrap gap-6 border-b pb-5 text-sm">
            {patientLink(tx.patientId)}
            <button
              className="text-blue-600 hover:underline"
              onClick={() => navigate("treatments", tx.id)}
            >
              View {tx.type} treatment{" "}
              <ArrowRight className="inline w-3 h-3 ml-1" />
            </button>
          </div>
          <PaymentPlan
            key={plan.id}
            plan={plan}
            update={pay}
            undo={undo}
            canUndo={history.at(-1)?.planId === plan.id}
          />
        </Card>
      </>
    )
  } else if (route.screen === 'manage') {
    title = 'Manage clinic data'
    subtitle = 'Flexible treatment types, payment schedules, collections, costs, notes, and patient notes.'
    const kind = (['treatments','plans','payments','expenses','notes','uploads'].includes(route.tab || '') ? route.tab : 'treatments') as ManagerKind
    content = <>{route.returnTo && back('patients')}<DataManager key={`${kind}-${route.id || 'all'}`} kind={kind} patientId={route.id} patients={patients} treatments={allTreatments} plans={plans} receipts={receipts} expenses={expenses} notes={noteRecords} uploads={uploadRecords} onTab={tab=>navigate('manage',route.id,tab)} onSave={saveManagedRecord} onDelete={deleteManagedRecord} onOpen={(kind,record)=>navigate(kind==='plans'?'billing':'treatments',record.id)} /></>
  } else if (route.id) {
    title = "Record not found"
    subtitle = "Choose a record from the list to continue."
    content = back(route.screen in names ? route.screen : "dashboard")
  } else if (route.screen === "patients") {
    subtitle =
      `${patients.length} patients · Open a profile to see their complete care journey.`
    const rows = patients.filter(item=>{
      const txs=allTreatments.filter(t=>t.patientId===item.id)
      const visits=appointments.filter(a=>a.patientId===item.id)
      const payments=receipts.filter(r=>txs.some(t=>t.id===r.treatmentId))
      const searchable=[item.name,item.phone,item.email,...txs.flatMap(t=>[t.type,t.category,t.description,t.cost]),...visits.flatMap(a=>[a.date,a.reason,a.note,...(a.services?.map(s=>s.type)||[])]),...noteRecords.filter(n=>n.patientId===item.id).map(n=>n.text),...uploadRecords.filter(n=>n.patientId===item.id).map(n=>n.text),...payments.flatMap(r=>[r.date,r.method,r.amount])].join(' ')
      const overdue=patientPlans(item.id).some(p=>p.installments.some(i=>i.due && i.due<demoDate && i.paid<i.amount))
      return match(searchable) && (filter==='All' || filter==='Outstanding balance' && balance(item.id)>0 || filter==='Overdue'&&overdue || filter==='Price pending'&&txs.some(t=>t.priceKnown===false) || filter==='No payment schedule'&&txs.some(t=>t.priceKnown!==false&&t.cost>sumAmounts(receipts.filter(r=>r.treatmentId===t.id))&&!plans.some(p=>p.treatmentId===t.id)))
    })
    content = (
      <Card className="gap-0 overflow-hidden">
        {toolbar("Search patients, treatments, dates, notes, or payments…",['Outstanding balance','Overdue','Price pending','No payment schedule'])}
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                {[
                  "Patient",
                  "Contact",
                  "Treatments",
                  "Remaining balance",
                  "",
                ].map((name, index) => (
                  <th key={index} className="p-5 font-medium">
                    {name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50">
                  <td className="p-5">
                    <button
                      onClick={() => navigate("patients", item.id)}
                      className="flex items-center gap-3 text-left"
                    >
                      <span
                        className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${item.color}`}
                      >
                        {item.initials}
                      </span>
                      <span>
                        <span className="block font-medium text-slate-900">
                          {item.name}
                        </span>
                        <span className="text-xs text-slate-500">
                          #{String(item.id).padStart(5, "0")} · {item.age} years
                        </span>
                      </span>
                    </button>
                  </td>
                  <td className="p-5 whitespace-nowrap">
                    <p>{item.phone}</p>
                    <p className="text-slate-500 mt-1">{item.email}</p>
                  </td>
                  <td className="p-5">
                    {
                      allTreatments.filter((tx) => tx.patientId === item.id)
                        .length
                    }
                  </td>
                  <td className="p-5 whitespace-nowrap">
                    {money(balance(item.id))}
                  </td>
                  <td className="p-5">
                    <Button
                      variant="ghost"
                      className="text-blue-600"
                      onClick={() => navigate("patients", item.id)}
                    >
                      View profile
                      <ArrowRight />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!rows.length && (
          <p className="p-10 text-center text-slate-500">
            No patients match your search.
          </p>
        )}
      </Card>
    )
  } else if (route.screen === "appointments") {
    subtitle = "Appointments linked to the right patient and treatment."
    const rows = appointments.filter(
      (item) =>
        match(`${patientFor(item.patientId).name} ${item.reason} ${item.note} ${item.services?.map(s=>s.type).join(' ')} ${item.date}`),
    )
    content = (
      <Card className="gap-0 overflow-hidden">
        {toolbar("Search patient, service, date, or note…")}
        {appointmentRows(rows)}
        {!rows.length && (
          <p className="p-10 text-center text-slate-500">
            No appointments match your filters.
          </p>
        )}
      </Card>
    )
  } else if (route.screen === "treatments") {
    subtitle = "Track demand by treatment type and category, then open individual cases below."
    const rows = allTreatments.filter(
      (item) =>
        match(`${patientFor(item.patientId).name} ${item.type}`) &&
        (filter === "All" || item.status === filter),
    )
    content = (
      <>
      {stats([
        ['Total treatments', String(allTreatments.length)],
        ['Completed treatments', String(allTreatments.filter(t=>t.status==='Completed').length)],
        ['In progress', String(allTreatments.filter(t=>t.status==='In progress').length)],
        ['Planned treatments', String(allTreatments.filter(t=>t.status==='Planned').length)],
      ])}
      <p className="text-xs text-slate-500">Clinical completion across all patients and dates, independent of payment status. Choose Completed below to view finished treatments.</p>
      <Card className="gap-0 overflow-hidden"><div className="p-5 border-b flex justify-between items-center gap-3"><div><h2 className="font-semibold">Treatment demand · all dates</h2><p className="text-xs text-slate-500 mt-1">One treatment case counts once, regardless of appointment count.</p></div><AddTreatmentButton patients={patients} onAdd={entry => { setExtraTreatments(previous => [...previous, { ...entry, id: Math.max(104,...allTreatments.map(t => t.id)) + 1 }]); toast.success('Treatment added. Demand updated.') }} /></div><TreatmentDemand treatments={allTreatments} receipts={receipts} onType={type => setQuery(type)} /></Card>
      <Card className="gap-0 overflow-hidden">
        {toolbar("Search patient or treatment…", [
          "Planned",
          "In progress",
          "Completed",
        ])}
        {treatmentRows(rows)}
        {!rows.length && (
          <p className="p-10 text-center text-slate-500">
            No treatments match your filters.
          </p>
        )}
      </Card>
      </>
    )
  } else if (route.screen === "billing") {
    subtitle = "Track payment arrangements and money received."
    const rows = plans.filter(
      (item) =>
        match(
          `${patientFor(treatmentFor(item.treatmentId).patientId).name} ${treatmentFor(item.treatmentId).type}`,
        ) &&
        (filter === "All" || planStatus(item) === filter),
    )
    content = (
      <>
        {stats([
          [
            "Total plan value",
            money(plans.reduce((sum, item) => sum + planTotal(item), 0)),
          ],
          [
            "Paid amount",
            money(plans.reduce((sum, item) => sum + planPaid(item), 0)),
          ],
          [
            "Remaining balance",
            money(
              plans.reduce(
                (sum, item) => sum + planTotal(item) - planPaid(item),
                0,
              ),
            ),
          ],
        ])}
        <Card className="gap-0 overflow-hidden">
          {toolbar("Search patient or treatment…", [
            "Active",
            "Overdue",
            "Paid in full",
          ])}
          {planRows(rows)}
          {!rows.length && (
            <p className="p-10 text-center text-slate-500">
              No payment plans match your filters.
            </p>
          )}
        </Card>
      </>
    )
  } else {
    title = "Clinic finances"
    subtitle = "Collections, upcoming payments, overdue balances, and treatment demand — in EGP."
    content = <FinancialDashboard patients={patients} receipts={receipts} expenses={expenses} plans={plans} treatments={allTreatments} onManage={kind=>navigate('manage',undefined,kind)}
      recordPayment={pay} addExpense={entry => { setExpenses(previous => [...previous, entry]); toast.success('Expense added. Cash summary updated.') }}
      addTreatment={entry => { setExtraTreatments(previous => [...previous, { ...entry, id: Math.max(104,...allTreatments.map(t => t.id)) + 1 }]); toast.success('Treatment added. Demand updated.') }}
      openPlan={id => navigate('billing', id)} />
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      <div>
        <p className="text-xs text-slate-400 mb-3">
          {route.returnTo ? `${patientFor(route.returnTo.id)?.name || 'Patient profile'} / ` : 'Clinic workspace / '}{names[route.screen] || "Dashboard"}
          {route.id ? " / Details" : ""}
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          {title}
        </h1>
        <p className="text-sm text-slate-500 mt-2">{subtitle}</p>
        {route.screen === 'patients' && !route.id && <Button className="mt-4 bg-blue-600 hover:bg-blue-700" onClick={() => { setEditingPatient(undefined); setPatientFormOpen(true) }}><Plus />Add patient</Button>}
        {route.screen === 'patients' && patient && <div className="flex gap-3 mt-4"><Button variant="outline" onClick={() => { setEditingPatient(patient); setPatientFormOpen(true) }}>Edit patient</Button><Button variant="outline" className="text-red-600 border-red-200 hover:bg-red-50" onClick={() => setDeletePatientOpen(true)}>Delete patient</Button></div>}
        {route.screen === 'treatments' && treatment && <Button variant="outline" className="mt-4" onClick={()=>navigate('manage',route.returnTo?.id,'treatments')}>Edit / delete treatments</Button>}
        {route.screen === 'billing' && plan && <Button variant="outline" className="mt-4" onClick={()=>navigate('manage',route.returnTo?.id,'plans')}>Edit / delete payment plans</Button>}
        {route.screen === 'billing' && !route.id && <Button variant="outline" className="mt-4" onClick={()=>navigate('manage',undefined,'plans')}>Add / edit / delete plans</Button>}
        {route.screen === 'treatments' && !route.id && <Button variant="outline" className="mt-4" onClick={()=>navigate('manage',undefined,'treatments')}>Add / edit / delete treatments</Button>}
        {route.screen === 'appointments' && appointment && <div className="flex gap-3 mt-4"><Button variant="outline" onClick={() => { setEditingAppointment(appointment); setAppointmentFormOpen(true) }}>Edit appointment</Button><Button variant="outline" className="text-red-600 border-red-200 hover:bg-red-50" onClick={() => setDeleteAppointmentTarget(appointment)}>Delete appointment</Button></div>}
        {route.screen === 'appointments' && !route.id && <Button disabled={!patients.length} className="mt-4 bg-blue-600 hover:bg-blue-700" onClick={() => { setEditingAppointment(undefined); setAppointmentPatient(undefined); setAppointmentFormOpen(true) }}><Plus />Add appointment</Button>}
      </div>
      {content}
      {recordPreview&&viewedRecord&&<RecordPreview kind={recordPreview.kind} record={viewedRecord} patients={patients} treatments={allTreatments} appointments={appointments} onClose={()=>setRecordPreview(null)} onEdit={()=>{setRecordPreview(null);if(recordPreview.kind==='appointments'){setEditingAppointment(viewedRecord);setAppointmentFormOpen(true)}else setManagerModal({kind:recordPreview.kind,patientId:viewedRecord.patientId || treatmentFor(viewedRecord.treatmentId)?.patientId,editId:viewedRecord.id})}} onDelete={()=>{setRecordPreview(null);if(recordPreview.kind==='appointments')setDeleteAppointmentTarget(viewedRecord);else setDeleteRecordTarget({kind:recordPreview.kind,record:viewedRecord})}} onPay={recordPreview.kind==='plans'?()=>{setRecordPreview(null);setPlanModalId(Number(recordPreview.id))}:undefined}/>}
      {managerModal&&<DataManager modal onClose={()=>setManagerModal(null)} key={`${managerModal.kind}-${managerModal.patientId}-${managerModal.editId}`} initialEditId={managerModal.editId} onEditorClose={managerModal.editId!==undefined?()=>setManagerModal(null):undefined} kind={managerModal.kind} patientId={managerModal.patientId} patients={patients} appointments={appointments} treatments={allTreatments} plans={plans} receipts={receipts} expenses={expenses} notes={noteRecords} uploads={uploadRecords} onTab={kind=>setManagerModal({...managerModal,kind,editId:undefined})} onSave={saveManagedRecord} onDelete={deleteManagedRecord} onOpen={(kind,record)=>{if(kind==='plans'){setManagerModal(null);setPlanModalId(record.id)}else setManagerModal({...managerModal,kind:'treatments',editId:record.id})}}/>}
      <Dialog open={!!plans.find(p=>p.id===planModalId)} onOpenChange={open=>{if(!open)setPlanModalId(undefined)}}><DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-5xl"><DialogHeader><DialogTitle>Patient payment plan</DialogTitle><DialogDescription>Payments belong to the treatment balance. Visits are optional references.</DialogDescription></DialogHeader>{plans.find(p=>p.id===planModalId)&&<><Button variant="outline" className="w-fit" onClick={()=>{setManagerModal({kind:'plans',patientId:treatmentFor(plans.find(p=>p.id===planModalId)!.treatmentId).patientId,editId:planModalId});setPlanModalId(undefined)}}>Edit payment arrangement</Button><PaymentPlan plan={plans.find(p=>p.id===planModalId)!} update={pay} undo={undo} canUndo={history.at(-1)?.planId===planModalId}/></>}</DialogContent></Dialog>
      <PatientForm key={`${editingPatient?.id || 'new'}-${patientFormOpen}`} patient={editingPatient} open={patientFormOpen} onClose={() => setPatientFormOpen(false)} onSave={entry => { if(editingPatient) { setPatients(previous => previous.map(p => p.id === editingPatient.id ? {...entry,id:p.id} : p)); toast.success('Patient updated.'); return; } const id = nextPatientId.current++; setPatients(previous => [...previous, {...entry,id}]); toast.success('Patient added. Ready for treatments and appointments.'); navigate('patients',id) }} />
      <Dialog open={deletePatientOpen} onOpenChange={setDeletePatientOpen}><DialogContent><DialogHeader><DialogTitle>Delete patient?</DialogTitle><DialogDescription>Delete {patient?.name} and their linked appointments, treatments, payment plans, payments, notes, and uploads. This also removes their amounts from the financial dashboard. Wait for the saved confirmation before closing the app.</DialogDescription></DialogHeader><div className="flex justify-end gap-3"><Button variant="outline" onClick={() => setDeletePatientOpen(false)}>Cancel</Button><Button variant="destructive" onClick={deleteSelectedPatient}>Delete patient and records</Button></div></DialogContent></Dialog>
      <Dialog open={!!deleteAppointmentTarget} onOpenChange={open=>{if(!open)setDeleteAppointmentTarget(null)}}><DialogContent><DialogHeader><DialogTitle>Delete appointment?</DialogTitle><DialogDescription>Remove this visit from the patient history. Treatments and payments remain recorded.</DialogDescription></DialogHeader><p className="text-sm">{deleteAppointmentTarget?.reason}</p><div className="flex justify-end gap-3"><Button variant="outline" onClick={()=>setDeleteAppointmentTarget(null)}>Cancel</Button><Button variant="destructive" onClick={()=>{setAppointments(previous=>previous.filter(a=>a.id!==deleteAppointmentTarget?.id));setReceipts(previous=>previous.map(r=>r.appointmentId===deleteAppointmentTarget?.id?{...r,appointmentId:undefined}:r));setDeleteAppointmentTarget(null);toast.success('Appointment deleted.');if(route.screen==='appointments'&&route.id)navigate('appointments')}}>Delete appointment</Button></div></DialogContent></Dialog>
      <Dialog open={!!deleteRecordTarget} onOpenChange={open=>{if(!open)setDeleteRecordTarget(null)}}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Delete {deleteRecordTarget?.kind==='plans'?'payment plan':deleteRecordTarget?.kind==='treatments'?'treatment':deleteRecordTarget?.kind==='payments'?'payment':deleteRecordTarget?.kind==='expenses'?'expense':deleteRecordTarget?.kind==='notes'?'patient note':'sample upload'}?
            </DialogTitle>
            <DialogDescription>
              {deleteRecordTarget?.kind==='treatments'
                ? 'This also removes linked appointments, payment plans, and payment records.'
                : deleteRecordTarget?.kind==='plans'
                  ? 'The schedule will be removed; received payments remain recorded against the treatment.'
                  : 'This record will be removed from the clinic data and related totals will update.'}
            </DialogDescription>
          </DialogHeader>
          {deleteRecordTarget&&<p className="text-sm">
            {deleteRecordTarget.kind==='treatments'
              ? `${patientFor(deleteRecordTarget.record.patientId).name} · ${deleteRecordTarget.record.type}`
              : deleteRecordTarget.kind==='plans'
                ? `${treatmentFor(deleteRecordTarget.record.treatmentId).type} · Plan #${deleteRecordTarget.record.id}`
                : deleteRecordTarget.kind==='payments'
                  ? `${money(deleteRecordTarget.record.amount)} · ${treatmentFor(deleteRecordTarget.record.treatmentId).type}`
                  : deleteRecordTarget.kind==='expenses'
                    ? `${deleteRecordTarget.record.category} · ${money(deleteRecordTarget.record.amount)}`
                    : deleteRecordTarget.record.text}
          </p>}
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={()=>setDeleteRecordTarget(null)}>Cancel</Button>
            <Button variant="destructive" onClick={()=>{if(deleteRecordTarget)deleteManagedRecord(deleteRecordTarget.kind,deleteRecordTarget.record);setDeleteRecordTarget(null)}}>Delete record</Button>
          </div>
        </DialogContent>
      </Dialog>
      {appointmentFormOpen && <AppointmentForm open appointment={editingAppointment} patients={patients} treatments={allTreatments} plans={plans} receipts={receipts} patientId={appointmentPatient} onClose={()=>setAppointmentFormOpen(false)} onSave={(entry,changedTreatments)=>{ const updatedTreatments=[...allTreatments.filter(t=>!changedTreatments?.some(changed=>changed.id===t.id)),...(changedTreatments || [])];const saved=resolveAppointment({...entry,id:editingAppointment?.id || Math.max(200,...appointments.map(a=>a.id))+1},updatedTreatments);changedTreatments?.forEach(record=>saveManagedRecord('treatments',record,true));if(editingAppointment){setAppointments(previous=>previous.map(a=>a.id===editingAppointment.id?saved:a));setReceipts(previous=>reconcileVisitReceipts(previous,saved));}else setAppointments(previous=>[...previous,saved]);toast.success(editingAppointment?'Appointment updated.':'Appointment added.'); }} />}

    </div>
  )
}
