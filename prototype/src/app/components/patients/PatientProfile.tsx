import { 
  X, 
  User, 
  Phone, 
  Mail, 
  MapPin,
  Calendar,
  FileText,
  MessageSquare,
  Image as ImageIcon,
  Download
} from 'lucide-react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';

interface PatientProfileProps {
  patient: any;
  onClose: () => void;
}

const visitHistory = [
  { id: 1, date: 'Nov 10, 2025', service: 'Teeth Whitening', doctor: 'Dr. Ayesha Khan', cost: '$250', status: 'completed' },
  { id: 2, date: 'Sep 15, 2025', service: 'Routine Cleaning', doctor: 'Dr. Emily Davis', cost: '$150', status: 'completed' },
  { id: 3, date: 'Jun 22, 2025', service: 'Dental Checkup', doctor: 'Dr. Ayesha Khan', cost: '$100', status: 'completed' },
  { id: 4, date: 'Mar 10, 2025', service: 'Cavity Filling', doctor: 'Dr. Michael Chen', cost: '$200', status: 'completed' },
];

const prescriptions = [
  { id: 1, date: 'Nov 10, 2025', medication: 'Ibuprofen 400mg', dosage: '2x daily', duration: '5 days', doctor: 'Dr. Ayesha Khan' },
  { id: 2, date: 'Sep 15, 2025', medication: 'Fluoride Rinse', dosage: '1x daily', duration: '30 days', doctor: 'Dr. Emily Davis' },
];

const aiConversations = [
  { id: 1, date: 'Nov 13, 2025', topic: 'Appointment Booking', messages: 12, status: 'Booked successfully' },
  { id: 2, date: 'Nov 8, 2025', topic: 'Pricing Inquiry', messages: 6, status: 'Info provided' },
  { id: 3, date: 'Oct 25, 2025', topic: 'Treatment Question', messages: 8, status: 'Resolved' },
];

const uploads = [
  { id: 1, name: 'X-Ray-Front.jpg', type: 'X-Ray', date: 'Nov 10, 2025', size: '2.4 MB' },
  { id: 2, name: 'Before-Treatment.jpg', type: 'Photo', date: 'Sep 15, 2025', size: '1.8 MB' },
  { id: 3, name: 'After-Treatment.jpg', type: 'Photo', date: 'Sep 15, 2025', size: '1.9 MB' },
];

export function PatientProfile({ patient, onClose }: PatientProfileProps) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <Card className="bg-white w-full max-w-5xl my-8">
        <div className="sticky top-0 bg-white p-6 border-b border-slate-200 flex items-center justify-between z-10">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center">
              <span className="text-xl text-white">
                {patient.name.split(' ').map((n: string) => n[0]).join('')}
              </span>
            </div>
            <div>
              <h2 className="text-slate-900 mb-1">{patient.name}</h2>
              <p className="text-sm text-slate-600">Patient ID: #{patient.id.toString().padStart(5, '0')}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
            <X className="w-5 h-5 text-slate-600" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Personal Info */}
          <div>
            <h3 className="text-slate-900 mb-4">Personal Information</h3>
            <div className="grid grid-cols-4 gap-4">
              <div className="flex items-start gap-3 p-4 bg-slate-50 rounded-lg">
                <User className="w-5 h-5 text-slate-600 mt-0.5" />
                <div>
                  <p className="text-xs text-slate-600 mb-1">Age</p>
                  <p className="text-slate-900">{patient.age} years</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-4 bg-slate-50 rounded-lg">
                <Phone className="w-5 h-5 text-slate-600 mt-0.5" />
                <div>
                  <p className="text-xs text-slate-600 mb-1">Phone</p>
                  <p className="text-slate-900">{patient.phone}</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-4 bg-slate-50 rounded-lg">
                <Mail className="w-5 h-5 text-slate-600 mt-0.5" />
                <div>
                  <p className="text-xs text-slate-600 mb-1">Email</p>
                  <p className="text-slate-900">{patient.email}</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-4 bg-slate-50 rounded-lg">
                <MapPin className="w-5 h-5 text-slate-600 mt-0.5" />
                <div>
                  <p className="text-xs text-slate-600 mb-1">Location</p>
                  <p className="text-slate-900">New York, NY</p>
                </div>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4">
            <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
              <p className="text-sm text-blue-600 mb-1">Total Visits</p>
              <p className="text-2xl text-slate-900">{patient.visits}</p>
            </div>
            <div className="p-4 bg-green-50 rounded-lg border border-green-200">
              <p className="text-sm text-green-600 mb-1">Last Visit</p>
              <p className="text-2xl text-slate-900">{patient.lastVisit}</p>
            </div>
            <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
              <p className="text-sm text-purple-600 mb-1">Total Spent</p>
              <p className="text-2xl text-slate-900">$1,250</p>
            </div>
          </div>

          {/* Tabs */}
          <Tabs defaultValue="visits" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="visits">Visit History</TabsTrigger>
              <TabsTrigger value="prescriptions">Prescriptions</TabsTrigger>
              <TabsTrigger value="uploads">Uploads</TabsTrigger>
            </TabsList>

            <TabsContent value="visits" className="space-y-4 mt-6">
              {visitHistory.map((visit) => (
                <div key={visit.id} className="p-4 bg-white border border-slate-200 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <Calendar className="w-5 h-5 text-blue-600" />
                      <div>
                        <p className="text-slate-900">{visit.service}</p>
                        <p className="text-sm text-slate-600">{visit.date} • {visit.doctor}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-slate-900">{visit.cost}</p>
                      <Badge className="bg-green-100 text-green-700 border-green-200">
                        {visit.status}
                      </Badge>
                    </div>
                  </div>
                </div>
              ))}
            </TabsContent>

            <TabsContent value="prescriptions" className="space-y-4 mt-6">
              {prescriptions.map((rx) => (
                <div key={rx.id} className="p-4 bg-white border border-slate-200 rounded-lg">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      <FileText className="w-5 h-5 text-purple-600 mt-0.5" />
                      <div>
                        <p className="text-slate-900">{rx.medication}</p>
                        <p className="text-sm text-slate-600 mt-1">
                          Dosage: {rx.dosage} • Duration: {rx.duration}
                        </p>
                        <p className="text-sm text-slate-600">
                          Prescribed by {rx.doctor} on {rx.date}
                        </p>
                      </div>
                    </div>
                    <Button variant="outline" size="sm">
                      <Download className="w-4 h-4 mr-2" />
                      Download
                    </Button>
                  </div>
                </div>
              ))}
            </TabsContent>

            <TabsContent value="conversations" className="space-y-4 mt-6">
              {aiConversations.map((conv) => (
                <div key={conv.id} className="p-4 bg-white border border-slate-200 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <MessageSquare className="w-5 h-5 text-blue-600" />
                      <div>
                        <p className="text-slate-900">{conv.topic}</p>
                        <p className="text-sm text-slate-600">
                          {conv.date} • {conv.messages} messages
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="bg-green-100 text-green-700 border-green-200">
                        {conv.status}
                      </Badge>
                      <Button variant="outline" size="sm">
                        View Chat
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </TabsContent>

            <TabsContent value="uploads" className="space-y-4 mt-6">
              <div className="grid grid-cols-3 gap-4">
                {uploads.map((file) => (
                  <div key={file.id} className="p-4 bg-white border border-slate-200 rounded-lg">
                    <div className="w-full h-32 bg-slate-100 rounded-lg flex items-center justify-center mb-3">
                      <ImageIcon className="w-12 h-12 text-slate-400" />
                    </div>
                    <p className="text-sm text-slate-900 mb-1">{file.name}</p>
                    <div className="flex items-center justify-between text-xs text-slate-600">
                      <span>{file.type}</span>
                      <span>{file.size}</span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1">{file.date}</p>
                    <Button variant="outline" size="sm" className="w-full mt-3">
                      <Download className="w-3 h-3 mr-2" />
                      Download
                    </Button>
                  </div>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </Card>
    </div>
  );
}