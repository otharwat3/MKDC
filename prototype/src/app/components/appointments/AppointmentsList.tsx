import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { 
  Search, 
  Filter, 
  Calendar as CalendarIcon,
  MoreVertical,
  Eye,
  Edit,
  X
} from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../ui/table';
import { useState } from 'react';
import { AppointmentDetail } from './AppointmentDetail';
import { AppointmentsCalendar } from './AppointmentsCalendar';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { toast } from 'sonner@2.0.3';

const appointments = [
  { id: 1, patient: 'Amina Yousaf', service: 'Teeth Whitening', date: 'Nov 14, 2025', time: '09:00 AM', status: 'confirmed', doctor: 'Dr. Ayesha Khan' },
  { id: 2, patient: 'Hassan Ali', service: 'Dental Implant', date: 'Nov 14, 2025', time: '10:30 AM', status: 'confirmed', doctor: 'Dr. Ahmed Malik' },
  { id: 3, patient: 'Zainab Ahmed', service: 'Lip Filler', date: 'Nov 14, 2025', time: '11:00 AM', status: 'pending', doctor: 'Dr. Ayesha Khan' },
  { id: 4, patient: 'Usman Farooq', service: 'Routine Cleaning', date: 'Nov 14, 2025', time: '02:00 PM', status: 'confirmed', doctor: 'Dr. Fatima Hassan' },
  { id: 5, patient: 'Maryam Khan', service: 'Botox Treatment', date: 'Nov 14, 2025', time: '03:30 PM', status: 'confirmed', doctor: 'Dr. Ayesha Khan' },
  { id: 6, patient: 'Bilal Hussain', service: 'Dental Veneers', date: 'Nov 15, 2025', time: '09:30 AM', status: 'confirmed', doctor: 'Dr. Ahmed Malik' },
  { id: 7, patient: 'Hira Rashid', service: 'Root Canal', date: 'Nov 15, 2025', time: '11:00 AM', status: 'confirmed', doctor: 'Dr. Fatima Hassan' },
  { id: 8, patient: 'Omar Sheikh', service: 'Teeth Scaling', date: 'Nov 15, 2025', time: '01:00 PM', status: 'cancelled', doctor: 'Dr. Ayesha Khan' },
  { id: 9, patient: 'Sana Malik', service: 'Dermal Fillers', date: 'Nov 16, 2025', time: '10:00 AM', status: 'pending', doctor: 'Dr. Ayesha Khan' },
  { id: 10, patient: 'Ibrahim Akhtar', service: 'Composite Bonding', date: 'Nov 16, 2025', time: '02:30 PM', status: 'confirmed', doctor: 'Dr. Ahmed Malik' },
];

export function AppointmentsList() {
  const [view, setView] = useState<'list' | 'calendar'>('list');
  const [selectedAppointment, setSelectedAppointment] = useState<any>(null);
  const [addAppointmentDialogOpen, setAddAppointmentDialogOpen] = useState(false);

  const handleAddAppointment = (e: React.FormEvent) => {
    e.preventDefault();
    setAddAppointmentDialogOpen(false);
    toast.success('Appointment added successfully');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'bg-green-100 text-green-700 border-green-200';
      case 'pending':
        return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'cancelled':
        return 'bg-red-100 text-red-700 border-red-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-slate-900 mb-1">Appointment Management</h1>
          <p className="text-slate-600">Manage all patient appointments and bookings</p>
        </div>
        <div className="flex gap-3">
          <div className="flex gap-2 bg-white border border-slate-200 rounded-lg p-1">
            <button
              onClick={() => setView('list')}
              className={`px-4 py-2 rounded text-sm transition-colors ${
                view === 'list' ? 'bg-blue-600 text-white' : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              List View
            </button>
            <button
              onClick={() => setView('calendar')}
              className={`px-4 py-2 rounded text-sm transition-colors ${
                view === 'calendar' ? 'bg-blue-600 text-white' : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              Calendar View
            </button>
          </div>
          <Dialog open={addAppointmentDialogOpen} onOpenChange={setAddAppointmentDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-blue-600 hover:bg-blue-700">
                <CalendarIcon className="w-4 h-4 mr-2" />
                New Appointment
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>New Appointment</DialogTitle>
                <DialogDescription>Schedule a new appointment for a patient</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleAddAppointment} className="space-y-4">
                <div>
                  <Label htmlFor="patient-select">Patient</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select patient" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="amina">Amina Yousaf</SelectItem>
                      <SelectItem value="hassan">Hassan Ali</SelectItem>
                      <SelectItem value="zainab">Zainab Ahmed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="service-select">Service</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select service" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="whitening">Teeth Whitening</SelectItem>
                      <SelectItem value="cleaning">Routine Cleaning</SelectItem>
                      <SelectItem value="implant">Dental Implant</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="doctor-select">Doctor</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select doctor" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ayesha">Dr. Ayesha Khan</SelectItem>
                      <SelectItem value="ahmed">Dr. Ahmed Malik</SelectItem>
                      <SelectItem value="fatima">Dr. Fatima Hassan</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="apt-date">Date</Label>
                  <Input id="apt-date" type="date" required />
                </div>
                <div>
                  <Label htmlFor="apt-time">Time</Label>
                  <Input id="apt-time" type="time" required />
                </div>
                <div className="flex gap-3 pt-4">
                  <Button type="button" variant="outline" onClick={() => setAddAppointmentDialogOpen(false)} className="flex-1">
                    Cancel
                  </Button>
                  <Button type="submit" className="flex-1 bg-blue-600 hover:bg-blue-700">
                    Add Appointment
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {view === 'list' ? (
        <Card className="bg-white border-slate-200">
          <div className="p-6 border-b border-slate-200">
            <div className="flex items-center gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input 
                  placeholder="Search by patient name, service, or doctor..." 
                  className="pl-10 bg-slate-50"
                />
              </div>
              <Button variant="outline" className="gap-2">
                <Filter className="w-4 h-4" />
                Filter
              </Button>
            </div>
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Patient Name</TableHead>
                <TableHead>Service</TableHead>
                <TableHead>Date & Time</TableHead>
                <TableHead>Doctor</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {appointments.map((apt) => (
                <TableRow key={apt.id}>
                  <TableCell>
                    <p className="text-slate-900">{apt.patient}</p>
                  </TableCell>
                  <TableCell>
                    <p className="text-slate-700">{apt.service}</p>
                  </TableCell>
                  <TableCell>
                    <p className="text-slate-900">{apt.date}</p>
                    <p className="text-sm text-slate-600">{apt.time}</p>
                  </TableCell>
                  <TableCell>
                    <p className="text-slate-700">{apt.doctor}</p>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={getStatusColor(apt.status)}>
                      {apt.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setSelectedAppointment(apt)}
                        className="h-8 w-8 p-0"
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      ) : (
        <AppointmentsCalendar />
      )}

      {selectedAppointment && (
        <AppointmentDetail
          appointment={selectedAppointment}
          onClose={() => setSelectedAppointment(null)}
        />
      )}
    </div>
  );
}