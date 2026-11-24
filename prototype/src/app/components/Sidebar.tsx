import {
  LayoutDashboard,
  Calendar,
  MessageSquare,
  Users,
  Stethoscope,
  Receipt,
  Zap,
  Settings,
  ChevronRight,
  DollarSign,
} from "lucide-react"
import { useState } from "react"

interface NavItem {
  icon: any
  label: string
  id: string
  badge?: string
}

const navItems: NavItem[] = [
  { icon: Users, label: "Patients", id: "patients" },
  { icon: Calendar, label: "Appointments", id: "appointments" },
  { icon: Stethoscope, label: "Treatments", id: "treatments" },
  { icon: Receipt, label: "Payment Plans", id: "billing" },
  { icon: LayoutDashboard, label: "Dashboard", id: "dashboard" },
  { icon: Settings, label: "Manage data", id: "manage" },
]

interface SidebarProps {
  doctorName?: string
  activeScreen?: string
  onScreenChange?: (screen: string) => void
}

export function Sidebar({
  doctorName = "Doctor",
  activeScreen = "patients",
  onScreenChange,
}: SidebarProps) {
  return (
    <div className="w-20 md:w-60 shrink-0 bg-white border-r border-slate-200 flex flex-col">
      <div className="p-4 md:p-6 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 shrink-0 bg-blue-600 rounded-lg flex items-center justify-center">
            <Stethoscope className="w-6 h-6 text-white" />
          </div>
          <div className="hidden md:block">
            <p className="text-sm font-semibold text-slate-900">
              MK Dental Clinic
            </p>
            <p className="text-xs text-slate-500 mt-1">Clinic workspace</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = activeScreen === item.id

          return (
            <button
              key={item.id}
              aria-label={item.label}
              title={item.label}
              aria-current={isActive ? "page" : undefined}
              onClick={() => onScreenChange?.(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
                isActive
                  ? "bg-blue-50 text-blue-600"
                  : "text-slate-700 hover:bg-slate-50"
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="hidden md:block flex-1 text-left text-sm">
                {item.label}
              </span>
              {item.badge && (
                <span className="px-2 py-0.5 bg-blue-600 text-white text-xs rounded-full">
                  {item.badge}
                </span>
              )}
              {isActive && <ChevronRight className="hidden md:block w-4 h-4" />}
            </button>
          )
        })}
      </nav>

      <div className="hidden md:block p-4 border-t border-slate-200">
        <div className="flex items-center gap-3 px-3 py-2">
          <div className="w-9 h-9 bg-slate-200 rounded-full flex items-center justify-center">
            <span className="text-sm text-slate-700">DR</span>
          </div>
          <div className="hidden md:block flex-1">
            <p className="text-sm text-slate-900">{doctorName}</p>
            <p className="text-xs text-slate-500">Admin</p>
          </div>
        </div>
      </div>
    </div>
  )
}
