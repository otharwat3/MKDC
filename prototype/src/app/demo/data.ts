export const money = (value: number) => `EGP ${value.toLocaleString("en-US", { maximumFractionDigits: 2 })}`
export const demoDate = "2026-10-25"
export const today = new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Cairo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())
export const dateLabel = (date: string) => !date ? "No fixed date" :
  new Date(`${date}T12:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
export const patients = [
  {
    id: 1,
    name: "Amina Yousaf",
    age: 28,
    phone: "+92 300 1234567",
    email: "amina.y@email.com",
    initials: "AY",
    note: "Prefers morning appointments. Discuss shade preferences at the next visit.",
    upload: "Whitening consultation — sample record",
    color: "bg-blue-100 text-blue-700",
  },
  {
    id: 2,
    name: "Hassan Ali",
    age: 42,
    phone: "+92 301 2345678",
    email: "hassan.a@email.com",
    initials: "HA",
    note: "Implant review scheduled. Patient requested a monthly installment plan.",
    upload: "Implant assessment — sample record",
    color: "bg-purple-100 text-purple-700",
  },
  {
    id: 3,
    name: "Zainab Ahmed",
    age: 35,
    phone: "+92 302 3456789",
    email: "zainab.a@email.com",
    initials: "ZA",
    note: "Review aligner fit and bring the current trays to the next appointment.",
    upload: "Aligner scan — sample record",
    color: "bg-orange-100 text-orange-700",
  },
]
export const treatments = [
  {
    id: 101,
    patientId: 1,
    type: "Teeth Whitening",
    status: "In progress",
    cost: 30000,
    description: "Two-session whitening course with a shade review.",
  },
  {
    id: 102,
    patientId: 2,
    type: "Dental Implant",
    status: "Planned",
    cost: 120000,
    description: "Single implant with consultation, placement, and review.",
  },
  {
    id: 103,
    patientId: 3,
    type: "Clear Aligners",
    status: "In progress",
    cost: 180000,
    description: "Aligner course with monthly progress reviews.",
  },
  {
    id: 104,
    patientId: 1,
    type: "Clear Aligners",
    status: "Completed",
    cost: 180000,
    description: "Previous aligner course. Retainer review completed.",
  },
]
export type AppointmentService = { treatmentId:number; type:string; category:string; priceKnown:boolean; cost:number; delivered:boolean };
export type AppointmentRecord = { id:number;patientId:number;treatmentId:number;date:string;time:string;duration:string;status:string;reason:string;note:string;services?:AppointmentService[] };
export const appointments: AppointmentRecord[] = [
  {
    id: 201,
    patientId: 1,
    treatmentId: 101,
    date: demoDate,
    time: "09:00 AM",
    duration: "45 minutes",
    status: "Confirmed",
    reason: "Whitening · session 2",
    note: "Review shade and sensitivity before the second session.",
  },
  {
    id: 202,
    patientId: 2,
    treatmentId: 102,
    date: demoDate,
    time: "10:30 AM",
    duration: "60 minutes",
    status: "Confirmed",
    reason: "Implant · consultation",
    note: "Discuss the treatment stages and review the payment schedule.",
  },
  {
    id: 203,
    patientId: 3,
    treatmentId: 103,
    date: demoDate,
    time: "02:00 PM",
    duration: "30 minutes",
    status: "Pending",
    reason: "Aligners · progress review",
    note: "Check current tray fit and plan the next set.",
  },
  {
    id: 204,
    patientId: 1,
    treatmentId: 104,
    date: "2026-09-20",
    time: "11:00 AM",
    duration: "30 minutes",
    status: "Completed",
    reason: "Aligners · final review",
    note: "Course completed. Retainer instructions reviewed.",
  },
]
export type Installment = { id: string; due: string; amount: number; paid: number }
export type Plan = {
  pricePending?: boolean
  mode?: "dated" | "per-session" | "flexible" | "cash"

  id: number
  treatmentId: number
  installments: Installment[]
}
export const initialPlans: Plan[] = [
  {
    id: 301,
    treatmentId: 101,
    installments: [
      { id: "301-1", due: "2026-10-01", amount: 10000, paid: 10000 },
      { id: "301-2", due: "2026-10-20", amount: 10000, paid: 0 },
      { id: "301-3", due: "2026-10-28", amount: 10000, paid: 0 },
    ],
  },
  {
    id: 302,
    treatmentId: 102,
    installments: [
      { id: "302-1", due: "2026-10-10", amount: 30000, paid: 30000 },
      { id: "302-2", due: "2026-11-10", amount: 30000, paid: 10000 },
      { id: "302-3", due: "2026-12-10", amount: 30000, paid: 0 },
      { id: "302-4", due: "2027-01-10", amount: 30000, paid: 0 },
    ],
  },
  {
    id: 303,
    treatmentId: 103,
    installments: [
      { id: "303-1", due: "2026-09-15", amount: 60000, paid: 60000 },
      { id: "303-2", due: "2026-10-15", amount: 60000, paid: 60000 },
      { id: "303-3", due: "2026-11-15", amount: 60000, paid: 60000 },
    ],
  },
]
export const planPaid = (plan: Plan) =>
  plan.installments.reduce((sum, item) => sum + Math.round(item.paid * 100), 0) / 100
export const planTotal = (plan: Plan) =>
  plan.installments.reduce((sum, item) => sum + Math.round(item.amount * 100), 0) / 100
export const installmentStatus = (item: Installment) =>
  item.paid === item.amount
    ? "Paid"
    : item.due && item.due < today
      ? "Overdue"
      : item.paid > 0
        ? "Partially paid"
        : item.due ? "Upcoming" : "Unscheduled"
export const planStatus = (plan: Plan) =>
  plan.pricePending ? 'Price pending' :
  planPaid(plan) === planTotal(plan)
    ? "Paid in full"
    : plan.installments.some((item) => installmentStatus(item) === "Overdue")
      ? "Overdue"
      : "Active"

export const appointmentStatuses = ["Pending", "Confirmed", "Completed", "Cancelled", "No-show"] as const
