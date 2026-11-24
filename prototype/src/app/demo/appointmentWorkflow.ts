import type { AppointmentRecord } from './data'
import type { Receipt, TreatmentRecord } from './finance'

// Treatment totals are shared; only the delivered flag belongs to this visit.
export function resolveAppointment(entry: AppointmentRecord, treatments: TreatmentRecord[]): AppointmentRecord {
  if (!entry.services?.length) throw new Error('Add at least one service.')
  const services = entry.services.map(service => {
    const treatment = treatments.find(t => t.id === service.treatmentId)
    if (!treatment || treatment.patientId !== entry.patientId) throw new Error('Choose treatments belonging to this patient.')
    return {...service, type: treatment.type, category: treatment.category || service.category, cost: treatment.cost, priceKnown: treatment.priceKnown !== false}
  })
  return {...entry, treatmentId: services[0].treatmentId, services}
}

export function reconcileVisitReceipts(receipts: Receipt[], appointment: AppointmentRecord): Receipt[] {
  const treatmentIds = new Set(appointment.services?.map(s => s.treatmentId) || [appointment.treatmentId])
  return receipts.map(receipt => receipt.appointmentId === appointment.id && !treatmentIds.has(receipt.treatmentId)
    ? {...receipt, appointmentId: undefined} : receipt)
}
