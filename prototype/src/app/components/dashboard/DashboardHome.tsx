import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { 
  Calendar, 
  MessageSquare, 
  DollarSign, 
  TrendingUp, 
  Clock,
  CheckCircle,
  AlertCircle,
  Users
} from 'lucide-react';

const todayAppointments = [
  { id: 1, time: '09:00 AM', patient: 'Amina Yousaf', service: 'Teeth Whitening', status: 'confirmed' },
  { id: 2, time: '10:30 AM', patient: 'Hassan Ali', service: 'Dental Implant Consultation', status: 'confirmed' },
  { id: 3, time: '11:00 AM', patient: 'Zainab Ahmed', service: 'Lip Filler', status: 'pending' },
  { id: 4, time: '02:00 PM', patient: 'Usman Farooq', service: 'Routine Cleaning', status: 'confirmed' },
  { id: 5, time: '03:30 PM', patient: 'Maryam Khan', service: 'Botox Treatment', status: 'confirmed' },
];


const pendingApprovals = [
  { id: 1, type: 'New Patient', name: 'Sana Malik', action: 'Registration' },
  { id: 2, type: 'Booking', name: 'Noman Siddiqui', action: 'Off-hours appointment request' },
  { id: 3, type: 'Treatment', name: 'Aisha Tariq', action: 'Advanced procedure approval' },
];

export function DashboardHome() {
  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-slate-900 mb-1">Dashboard Overview</h1>
        <p className="text-slate-600">Welcome back, Dr. Ayesha. Here's what's happening today.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-4 gap-6">
        <Card className="p-6 bg-white border-slate-200">
          <div className="flex items-start justify-between mb-4">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <Calendar className="w-6 h-6 text-blue-600" />
            </div>
            <span className="text-xs text-green-600 bg-green-50 px-2 py-1 rounded">+12%</span>
          </div>
          <p className="text-slate-600 text-sm mb-1">Today's Appointments</p>
          <p className="text-slate-900 text-2xl">18</p>
        </Card>


        <Card className="p-6 bg-white border-slate-200">
          <div className="flex items-start justify-between mb-4">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-purple-600" />
            </div>
            <span className="text-xs text-green-600 bg-green-50 px-2 py-1 rounded">+8%</span>
          </div>
          <p className="text-slate-600 text-sm mb-1">Revenue Today</p>
          <p className="text-slate-900 text-2xl">EGP 428,000</p>
        </Card>

        <Card className="p-6 bg-white border-slate-200">
          <div className="flex items-start justify-between mb-4">
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-orange-600" />
            </div>
            <span className="text-xs text-green-600 bg-green-50 px-2 py-1 rounded">+15%</span>
          </div>
          <p className="text-slate-600 text-sm mb-1">This Week Revenue</p>
          <p className="text-slate-900 text-2xl">EGP 2,856,000</p>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-3 gap-6">
        {/* Today's Appointments */}
        <Card className="col-span-2 bg-white border-slate-200">
          <div className="p-6 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h2 className="text-slate-900">Today's Appointments</h2>
              <p className="text-sm text-slate-600">Friday, November 14, 2025</p>
            </div>
            <button className="text-sm text-blue-600 hover:text-blue-700">View All</button>
          </div>
          <div className="divide-y divide-slate-100">
            {todayAppointments.map((apt) => (
              <div key={apt.id} className="p-4 flex items-center gap-4 hover:bg-slate-50 transition-colors">
                <div className="w-16 text-center">
                  <Clock className="w-4 h-4 text-slate-400 mx-auto mb-1" />
                  <p className="text-sm text-slate-900">{apt.time}</p>
                </div>
                <div className="flex-1">
                  <p className="text-slate-900">{apt.patient}</p>
                  <p className="text-sm text-slate-600">{apt.service}</p>
                </div>
                <Badge 
                  variant={apt.status === 'confirmed' ? 'default' : 'outline'}
                  className={apt.status === 'confirmed' ? 'bg-green-100 text-green-700 border-green-200' : 'bg-orange-100 text-orange-700 border-orange-200'}
                >
                  {apt.status}
                </Badge>
              </div>
            ))}
          </div>
        </Card>

        {/* Chatbot Performance */}
        
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-2 gap-6">
        {/* New Leads */}


        {/* Pending Approvals */}
       
      </div>
    </div>
  );
}