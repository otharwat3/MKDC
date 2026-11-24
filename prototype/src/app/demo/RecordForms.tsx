import { serviceCatalog, treatmentCategories, cairoNow } from "./catalog"
import { useState } from "react"
import { Button } from "../components/ui/button"
import { Input } from "../components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../components/ui/dialog"
import {
  patients as seedPatients,
  appointments as seedAppointments,
  today as demoDate,
  type AppointmentRecord,
  type AppointmentService,
  type Plan,
} from "./data"
import { type TreatmentRecord, type Receipt, categoryFor, sumAmounts, treatmentDate } from "./finance"

type Patient = typeof seedPatients[number]
type Appointment = AppointmentRecord
const selectClass =
  "block mt-2 w-full h-10 rounded-md border border-slate-200 bg-white px-3 text-sm"
export function PatientForm({
  open,
  onClose,
  onSave,
  patient,
}: {
  patient?: Patient
  open: boolean
  onClose: () => void
  onSave: (patient: Patient) => void
}) {
  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        if (!value) onClose()
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{patient ? "Edit patient" : "Add patient"}</DialogTitle>
          <DialogDescription>
            {patient ? "Update this patient’s contact information. Linked records stay connected." : "Create a demo patient, then add their treatments and appointments."}
          </DialogDescription>
        </DialogHeader>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault()
            const f = new FormData(e.currentTarget)
            const name = String(f.get("name")).trim()
            const phone = String(f.get("phone")).trim()
            if (!name || !phone) return
            onSave({
              ...patient,
              id: patient?.id || 0,
              name,
              phone,
              email: String(f.get("email")).trim(),
              age: Number(f.get("age")),
              initials: name
                .split(/\s+/)
                .slice(0, 2)
                .map((part) => part[0].toUpperCase())
                .join(""),
              note: patient?.note || "",
              upload: patient?.upload || "",
              color: patient?.color || "bg-blue-100 text-blue-700",
            })
            onClose()
          }}
        >
          <label className="block text-sm">
            Full name
            <Input
              name="name"
              defaultValue={patient?.name}
              autoFocus
              required
              maxLength={80}
              className="mt-2"
              placeholder="Patient full name"
            />
          </label>
          <div className="grid grid-cols-2 gap-4">
            <label className="text-sm">
              Age
              <Input
                name="age"
                defaultValue={patient?.age}
                type="number"
                min="1"
                max="120"
                step="1"
                required
                className="mt-2"
              />
            </label>
            <label className="text-sm">
              Phone number
              <Input
                name="phone"
                defaultValue={patient?.phone}
                type="tel"
                required
                className="mt-2"
                placeholder="01xxxxxxxxx"
              />
            </label>
          </div>
          <label className="block text-sm">
            Email (optional)
            <Input
              name="email"
              defaultValue={patient?.email}
              type="email"
              className="mt-2"
              placeholder="patient@example.com"
            />
          </label>
          <div className="flex justify-end gap-3">
            <Button variant="outline" type="button" onClick={onClose}>
              Cancel
            </Button>
            <Button className="bg-blue-600 hover:bg-blue-700">
              {patient ? "Save changes" : "Save patient"}
            </Button>
          </div>
          <p className="text-xs text-slate-500">
            Demo data only. Refresh resets added records.
          </p>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export function AppointmentForm({open,onClose,onSave,patients,treatments,patientId,appointment,plans=[],receipts=[]}:{open:boolean;onClose:()=>void;onSave:(appointment:Appointment,changedTreatments?:TreatmentRecord[])=>void;patients:Patient[];treatments:TreatmentRecord[];patientId?:number;appointment?:Appointment;plans?:Plan[];receipts?:Receipt[]}) {
  const [selectedPatient,setSelectedPatient]=useState(appointment?.patientId || patientId || patients[0]?.id);
  const initial=treatments.find(t=>t.id===appointment?.treatmentId);
  const [services,setServices]=useState<AppointmentService[]>(appointment?.services || (initial?[{treatmentId:initial.id,type:initial.type,category:initial.category || categoryFor(initial.type),priceKnown:initial.priceKnown!==false,cost:initial.cost,delivered:appointment?.status==='Completed'}]:[]));
  const [editingPrices,setEditingPrices]=useState<number[]>([]);
  const [category,setCategory]=useState<string>('Checkup & prevention');
  const [choice,setChoice]=useState('Checkup');
  const [custom,setCustom]=useState('');
  const [error,setError]=useState('');
  const [now]=useState(cairoNow);
  const [date,setDate]=useState(appointment?.date || now.date);
  const oldTime=appointment?.time;
  const [time,setTime]=useState(oldTime?(()=>{const [clock,meridiem]=oldTime.split(' ');const [h,m]=clock.split(':').map(Number);return `${String(h%12+(meridiem==='PM'?12:0)).padStart(2,'0')}:${String(m).padStart(2,'0')}`;})():now.time);
  const existing=treatments.filter(t=>t.patientId===selectedPatient);
  const addService=()=>{
    const item=choice.startsWith('existing:')?existing.find(t=>t.id===Number(choice.split(':')[1])):undefined;
    const type=item?.type || (category==='Other'?custom.trim():choice);
    if(!type){setError('Enter the other service name.');return;}
    const id=item?.id || Math.max(104,...treatments.map(t=>t.id),...services.map(s=>s.treatmentId))+1;
    if(services.some(s=>s.treatmentId===id)){setError('This treatment is already included.');return;}
    setServices(previous=>[...previous,{treatmentId:id,type,category:item?.category || category,priceKnown:item?item.priceKnown!==false:false,cost:item?.cost || 0,delivered:false}]);setError('');
  };
  return <Dialog open={open} onOpenChange={value=>{if(!value)onClose();}}><DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl"><DialogHeader><DialogTitle>{appointment?'Edit appointment':'Add appointment'}</DialogTitle><DialogDescription>Book the visit now. Add services and decide prices before or after the work. Link an existing treatment for a follow-up session, or add a new service. Treatment totals are charged once across all sessions.</DialogDescription></DialogHeader><form className="space-y-4" onSubmit={event=>{
    event.preventDefault();setError('');if(!services.length){setError('Add at least one service.');return;}
    for(const service of services){const paid=sumAmounts(receipts.filter(r=>r.treatmentId===service.treatmentId));if(!service.priceKnown && (paid>0 || plans.some(p=>p.treatmentId===service.treatmentId && p.mode!=='cash'))){setError(`${service.type} already has payments or a plan. Keep its price confirmed, or manage that plan first.`);return;}if(service.cost<paid){setError(`${service.type}: price cannot be less than ${paid} EGP already received.`);return;}}
    const form=new FormData(event.currentTarget);const [hours,minutes]=time.split(':').map(Number);
    const changed=services.filter(service=>!treatments.some(t=>t.id===service.treatmentId) || editingPrices.includes(service.treatmentId)).map(service=>({...treatments.find(t=>t.id===service.treatmentId),id:service.treatmentId,patientId:selectedPatient,type:service.type,category:service.category,cost:service.priceKnown?service.cost:0,priceKnown:service.priceKnown,status:treatments.find(t=>t.id===service.treatmentId)?.status || 'Planned',date:treatments.find(t=>t.id===service.treatmentId)?treatmentDate(treatments.find(t=>t.id===service.treatmentId)!):date,description:treatments.find(t=>t.id===service.treatmentId)?.description || 'Service recorded from a patient appointment.'}));
    onSave({id:appointment?.id || 0,patientId:selectedPatient,treatmentId:services[0].treatmentId,services,date,time:`${String(hours%12||12).padStart(2,'0')}:${String(minutes).padStart(2,'0')} ${hours>=12?'PM':'AM'}`,duration:appointment && form.get('actualMinutes')?`${form.get('actualMinutes')} minutes`:'',status:'',reason:String(form.get('reason')).trim() || services.map(s=>s.type).join(' + '),note:String(form.get('note')).trim()},changed);onClose();
  }}>
    <label className="block text-sm">Patient<select aria-label="Patient" value={selectedPatient} disabled={!!patientId || !!appointment} onChange={e=>{setSelectedPatient(Number(e.target.value));setServices([]);setEditingPrices([]);setChoice('Checkup');setCategory('Checkup & prevention');}} className={selectClass}>{patients.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
    <div className="grid grid-cols-2 gap-4"><label className="text-sm">Date<Input aria-label="Date" type="date" required value={date} onInput={e=>setDate(e.currentTarget.value)} onChange={e=>setDate(e.target.value)} className="mt-2"/></label><label className="text-sm">Time (Cairo)<Input aria-label="Time (Cairo)" type="time" required value={time} onInput={e=>setTime(e.currentTarget.value)} onChange={e=>setTime(e.target.value)} className="mt-2"/></label></div>
    <div className="rounded-lg border p-4 space-y-2"><label className="block text-sm font-medium">Attach to treatment plan (optional)<select aria-label="Attach to treatment plan" value="" className={selectClass} onChange={e=>{const item=existing.find(t=>t.id===Number(e.target.value));if(!item)return;setServices(previous=>previous.some(s=>s.treatmentId===item.id)?previous:[...previous,{treatmentId:item.id,type:item.type,category:item.category || categoryFor(item.type),priceKnown:item.priceKnown!==false,cost:item.cost,delivered:false}]);setError('');}}><option value="">Choose an existing treatment plan</option>{existing.filter(t=>!services.some(s=>s.treatmentId===t.id)).map(t=><option key={t.id} value={t.id}>{t.type} · {t.status} · #{t.id}</option>)}</select></label><p className="text-xs text-slate-500">Select a plan to link this visit to its existing treatment and session history. You can attach more than one, or add services below for a separate visit.</p>{!existing.length&&<p className="text-xs text-slate-500">No treatment plans for this patient yet.</p>}</div>
    <div className="rounded-lg bg-slate-50 border p-4 space-y-3"><h3 className="text-sm font-medium">Add a new treatment / service</h3><div className="grid sm:grid-cols-2 gap-3"><label className="text-sm">Category<select aria-label="Service category" value={category} className={selectClass} onChange={e=>{const value=e.target.value;setCategory(value);setChoice(serviceCatalog.find(s=>s.category===value)?.type || 'Other');}}>{treatmentCategories.map(c=><option key={c}>{c}</option>)}</select></label><label className="text-sm">Service<select aria-label="Service" value={choice} onChange={e=>setChoice(e.target.value)} className={selectClass}>{serviceCatalog.filter(s=>s.category===category).map(s=><option key={s.type} value={s.type}>{s.type}</option>)}</select></label></div>{category==='Other'&&!choice.startsWith('existing:')&&<label className="block text-sm">Other service name<Input value={custom} onChange={e=>setCustom(e.target.value)} className="mt-2" placeholder="Enter service name"/></label>}<Button variant="outline" type="button" onClick={addService}>Add service</Button></div>
    <div className="space-y-3">{services.map((service,index)=><div key={service.treatmentId} className="border rounded-lg p-4 space-y-3"><div className="flex justify-between items-center gap-3"><div><p className="text-sm font-medium">{service.type}</p><p className="text-xs text-slate-500">{service.category}{existing.some(t=>t.id===service.treatmentId)?` · Linked to treatment plan #${service.treatmentId}`:''}</p></div><Button type="button" variant="ghost" className="text-red-600" aria-label={`Remove ${service.type} from visit`} onClick={()=>setServices(previous=>previous.filter(s=>s.treatmentId!==service.treatmentId))}>Remove from visit</Button></div>{existing.some(t=>t.id===service.treatmentId)&&<div className="rounded-md bg-blue-50 p-3 text-sm"><p>{service.priceKnown?`Treatment total: EGP ${service.cost.toLocaleString()}`:'Treatment price not determined yet'} · shared across all sessions</p><label className="flex items-center gap-2 mt-2"><input type="checkbox" checked={editingPrices.includes(service.treatmentId)} onChange={e=>{const checked=e.target.checked;setEditingPrices(ids=>checked?[...ids,service.treatmentId]:ids.filter(id=>id!==service.treatmentId));if(!checked){const original=existing.find(t=>t.id===service.treatmentId)!;setServices(items=>items.map(item=>item.treatmentId===original.id?{...item,cost:original.cost,priceKnown:original.priceKnown!==false}:item));}}}/>Edit treatment total for all sessions</label></div>}{(!existing.some(t=>t.id===service.treatmentId)||editingPrices.includes(service.treatmentId))&&<div className="grid grid-cols-2 gap-3"><label className="text-sm">Price<select aria-label={`${service.type} price status`} className={selectClass} value={service.priceKnown?'known':'pending'} onChange={e=>setServices(previous=>previous.map(s=>s.treatmentId===service.treatmentId?{...s,priceKnown:e.target.value==='known'}:s))}><option value="pending">Not determined yet</option><option value="known">Set price (including EGP 0)</option></select></label>{service.priceKnown&&<label className="text-sm">Treatment total (EGP)<Input aria-label={`${service.type} price (EGP)`} type="number" min="0" step="0.01" required value={service.cost} onChange={e=>setServices(previous=>previous.map(s=>s.treatmentId===service.treatmentId?{...s,cost:Number(e.target.value)}:s))} className="mt-2"/></label>}</div>}<label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={service.delivered} onChange={e=>{const delivered=e.target.checked;setServices(previous=>previous.map(s=>s.treatmentId===service.treatmentId?{...s,delivered}:s));}}/>Session provided during this visit</label></div>)}</div>
    <p className="text-xs text-slate-500">EGP 0 means free; an undecided price stays pending. Prices are treatment totals, not an extra charge for every session.</p>
    <label className="block text-sm">Visit reason (optional)<Input aria-label="Visit reason (optional)" name="reason" defaultValue={appointment?.reason} className="mt-2"/></label><label className="block text-sm">Notes (optional)<textarea aria-label="Notes (optional)" name="note" rows={3} defaultValue={appointment?.note==='No appointment notes added.'?'':appointment?.note} className="mt-2 block w-full border rounded-md p-3 text-sm"/></label>
    {appointment&&<details className="text-sm"><summary className="cursor-pointer text-slate-500">After the visit (optional)</summary><label className="block mt-3">Actual time spent (minutes)<Input name="actualMinutes" type="number" min="1" step="1" defaultValue={parseInt(appointment.duration)||''} className="mt-2"/></label></details>}
    {error&&<p role="alert" className="text-sm text-red-600">{error}</p>}<div className="flex justify-end gap-3"><Button type="button" variant="outline" onClick={onClose}>Cancel</Button><Button className="bg-blue-600 hover:bg-blue-700">{appointment?'Save changes':'Save appointment'}</Button></div>
  </form></DialogContent></Dialog>;
}
