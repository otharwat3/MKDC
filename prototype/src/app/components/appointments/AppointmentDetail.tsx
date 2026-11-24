import { 
  X, 
  Calendar, 
  Clock, 
  User, 
  Phone, 
  Mail, 
  MapPin,
  CheckCircle,
  XCircle,
  Edit
} from 'lucide-react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';

interface AppointmentDetailProps {
  appointment: any;
  onClose: () => void;
}

const timeline = [
  { time: '2 days ago', event: 'Appointment booked via WhatsApp AI', status: 'completed' },
  { time: '1 day ago', event: 'Reminder sent to patient', status: 'completed' },
  { time: '4 hours ago', event: 'Patient confirmed attendance', status: 'completed' },
  { time: 'Today', event: 'Appointment scheduled', status: 'current' },
];

export function AppointmentDetail({ appointment, onClose }: AppointmentDetailProps) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="bg-white w-full max-w-3xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white p-6 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="text-slate-900 mb-1">Appointment Details</h2>
            <p className="text-sm text-slate-600">ID: #{appointment.id.toString().padStart(5, '0')}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
            <X className="w-5 h-5 text-slate-600" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Patient Info */}
          <div>
            <h3 className="text-slate-900 mb-4">Patient Information</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-start gap-3 p-4 bg-slate-50 rounded-lg">
                <User className="w-5 h-5 text-slate-600 mt-0.5" />
                <div>
                  <p className="text-xs text-slate-600 mb-1">Patient Name</p>
                  <p className="text-slate-900">{appointment.patient}</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-4 bg-slate-50 rounded-lg">
                <Phone className="w-5 h-5 text-slate-600 mt-0.5" />
                <div>
                  <p className="text-xs text-slate-600 mb-1">Phone Number</p>
                  <p className="text-slate-900">+1 (555) 123-4567</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-4 bg-slate-50 rounded-lg">
                <Mail className="w-5 h-5 text-slate-600 mt-0.5" />
                <div>
                  <p className="text-xs text-slate-600 mb-1">Email</p>
                  <p className="text-slate-900">{appointment.patient.toLowerCase().replace(' ', '.')}@email.com</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-4 bg-slate-50 rounded-lg">
                <MapPin className="w-5 h-5 text-slate-600 mt-0.5" />
                <div>
                  <p className="text-xs text-slate-600 mb-1">Address</p>
                  <p className="text-slate-900">123 Main St, City</p>
                </div>
              </div>
            </div>
          </div>

          {/* Appointment Details */}
          <div>
            <h3 className="text-slate-900 mb-4">Appointment Details</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-start gap-3 p-4 bg-blue-50 rounded-lg">
                <Calendar className="w-5 h-5 text-blue-600 mt-0.5" />
                <div>
                  <p className="text-xs text-blue-600 mb-1">Date</p>
                  <p className="text-slate-900">{appointment.date}</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-4 bg-blue-50 rounded-lg">
                <Clock className="w-5 h-5 text-blue-600 mt-0.5" />
                <div>
                  <p className="text-xs text-blue-600 mb-1">Time</p>
                  <p className="text-slate-900">{appointment.time}</p>
                </div>
              </div>
              <div className="col-span-2 p-4 bg-slate-50 rounded-lg">
                <p className="text-xs text-slate-600 mb-2">Service</p>
                <p className="text-slate-900 mb-2">{appointment.service}</p>
                <p className="text-sm text-slate-600">Duration: 60 minutes • Fee: $250</p>
              </div>
              <div className="col-span-2 p-4 bg-slate-50 rounded-lg">
                <p className="text-xs text-slate-600 mb-2">Assigned Doctor</p>
                <p className="text-slate-900">{appointment.doctor}</p>
              </div>
            </div>
          </div>

          {/* Timeline */}
          <div>
            <h3 className="text-slate-900 mb-4">Appointment Timeline</h3>
            <div className="space-y-3">
              {timeline.map((item, index) => (
                <div key={index} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      item.status === 'completed' 
                        ? 'bg-green-100' 
                        : item.status === 'current'
                        ? 'bg-blue-100'
                        : 'bg-slate-100'
                    }`}>
                      {item.status === 'completed' && <CheckCircle className="w-4 h-4 text-green-600" />}
                      {item.status === 'current' && <Clock className="w-4 h-4 text-blue-600" />}
                    </div>
                    {index < timeline.length - 1 && (
                      <div className="w-0.5 h-8 bg-slate-200"></div>
                    )}
                  </div>
                  <div className="flex-1 pb-4">
                    <p className="text-slate-900">{item.event}</p>
                    <p className="text-sm text-slate-600">{item.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Notes */}
          <div>
            <h3 className="text-slate-900 mb-4">Notes</h3>
            <div className="p-4 bg-slate-50 rounded-lg">
              <p className="text-slate-700">Patient requested morning appointment. First-time visit for aesthetic consultation.</p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4 border-t border-slate-200">
            <Button className="flex-1 bg-blue-600 hover:bg-blue-700">
              <Edit className="w-4 h-4 mr-2" />
              Reschedule
            </Button>
            <Button variant="outline" className="flex-1 border-green-600 text-green-700 hover:bg-green-50">
              <CheckCircle className="w-4 h-4 mr-2" />
              Confirm
            </Button>
            <Button variant="outline" className="flex-1 border-red-600 text-red-700 hover:bg-red-50">
              <XCircle className="w-4 h-4 mr-2" />
              Cancel
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
