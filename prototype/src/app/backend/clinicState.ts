import type { patients } from '../demo/data'
import type { AppointmentRecord, Plan } from '../demo/data'
import type { Expense, Receipt, TreatmentRecord } from '../demo/finance'
export type ClinicState = {
  patients: typeof patients
  appointments: AppointmentRecord[]
  rawPlans: Plan[]
  receipts: Receipt[]
  expenses: Expense[]
  notes: Record<number, string[]>
  uploads: Record<number, string[]>
  treatmentRecords: TreatmentRecord[]
  extraTreatments: TreatmentRecord[]
}
export const emptyClinic = (): ClinicState => ({patients:[],appointments:[],rawPlans:[],receipts:[],expenses:[],notes:{},uploads:{},treatmentRecords:[],extraTreatments:[]})
export function normaliseClinic(state: ClinicState): ClinicState {
  const next = structuredClone(state)
  const treatments = [...next.treatmentRecords, ...next.extraTreatments]
  for(const treatment of treatments){
    const plan=next.rawPlans.find(p=>p.treatmentId===treatment.id)
    if(plan?.mode==='cash'){
      plan.pricePending=treatment.priceKnown===false
      plan.installments=[{id:plan.installments[0]?.id || crypto.randomUUID(),due:plan.installments[0]?.due || '',amount:treatment.priceKnown===false?0:treatment.cost,paid:0}]
    }
  }
  let id = Math.max(303, ...next.rawPlans.map(p=>p.id)) + 1
  for (const t of treatments) {
    if (!next.rawPlans.some(p=>p.treatmentId===t.id)) next.rawPlans.push({
      id:id++,treatmentId:t.id,mode:'cash',pricePending:t.priceKnown===false,
      installments:[{id:crypto.randomUUID(),due:'',amount:t.priceKnown===false?0:t.cost,paid:0}],
    })
  }
  for(const plan of next.rawPlans){
    if(plan.mode==='cash' && plan.installments.length===1){
      next.receipts=next.receipts.map(r=>r.treatmentId===plan.treatmentId?{...r,installmentId:plan.installments[0].id}:r)
    }
  }
  return next
}
export function errorMessage(error: unknown): string {
  const message = typeof error==='object' && error && 'message' in error ? String(error.message) : String(error)
  if (message.includes('CLINIC_CONFLICT')) return 'Another tab or device saved changes. Reload the latest records before continuing. Your unsaved version can be exported below.'
  if (message.includes('clinic_load') || message.includes('schema cache')) return 'Database setup is not installed yet. Run supabase/migrations/001_clinic.sql in the Supabase SQL Editor, then retry.'
  return message
}
