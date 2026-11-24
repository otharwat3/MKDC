import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { Search, Filter, Eye, UserPlus } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../ui/table';
import { useState } from 'react';
import { PatientProfile } from './PatientProfile';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Label } from '../ui/label';
import { toast } from 'sonner@2.0.3';

const patients = [
  { id: 1, name: 'Amina Yousaf', age: 28, phone: '+92 300 1234567', email: 'amina.y@email.com', lastVisit: 'Nov 10, 2025', visits: 5, status: 'active' },
  { id: 2, name: 'Hassan Ali', age: 42, phone: '+92 301 2345678', email: 'hassan.a@email.com', lastVisit: 'Nov 8, 2025', visits: 12, status: 'active' },
  { id: 3, name: 'Zainab Ahmed', age: 35, phone: '+92 302 3456789', email: 'zainab.a@email.com', lastVisit: 'Oct 28, 2025', visits: 3, status: 'active' },
  { id: 4, name: 'Usman Farooq', age: 31, phone: '+92 303 4567890', email: 'usman.f@email.com', lastVisit: 'Nov 12, 2025', visits: 8, status: 'active' },
  { id: 5, name: 'Maryam Khan', age: 26, phone: '+92 304 5678901', email: 'maryam.k@email.com', lastVisit: 'Nov 5, 2025', visits: 15, status: 'vip' },
  { id: 6, name: 'Bilal Hussain', age: 39, phone: '+92 305 6789012', email: 'bilal.h@email.com', lastVisit: 'Sep 20, 2025', visits: 2, status: 'inactive' },
  { id: 7, name: 'Hira Rashid', age: 44, phone: '+92 306 7890123', email: 'hira.r@email.com', lastVisit: 'Nov 11, 2025', visits: 20, status: 'vip' },
  { id: 8, name: 'Omar Sheikh', age: 29, phone: '+92 307 8901234', email: 'omar.s@email.com', lastVisit: 'Nov 9, 2025', visits: 6, status: 'active' },
];

export function PatientsList() {
  const [selectedPatient, setSelectedPatient] = useState<any>(null);
  const [addPatientDialogOpen, setAddPatientDialogOpen] = useState(false);

  const handleAddPatient = (e: React.FormEvent) => {
    e.preventDefault();
    setAddPatientDialogOpen(false);
    toast.success('Patient added successfully');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-700 border-green-200';
      case 'vip':
        return 'bg-purple-100 text-purple-700 border-purple-200';
      case 'inactive':
        return 'bg-slate-100 text-slate-700 border-slate-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-slate-900 mb-1">Patient CRM</h1>
          <p className="text-slate-600">Manage patient records and information</p>
        </div>
        <Dialog open={addPatientDialogOpen} onOpenChange={setAddPatientDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-blue-600 hover:bg-blue-700 gap-2">
              <UserPlus className="w-4 h-4" />
              Add New Patient
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Patient</DialogTitle>
              <DialogDescription>Enter patient information to create a new record</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleAddPatient} className="space-y-4">
              <div>
                <Label htmlFor="patient-name">Full Name</Label>
                <Input id="patient-name" placeholder="John Doe" required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="age">Age</Label>
                  <Input id="age" type="number" placeholder="30" required />
                </div>
                <div>
                  <Label htmlFor="gender">Gender</Label>
                  <Input id="gender" placeholder="Male/Female" required />
                </div>
              </div>
              <div>
                <Label htmlFor="phone">Phone Number</Label>
                <Input id="phone" placeholder="+1 (555) 123-4567" required />
              </div>
              <div>
                <Label htmlFor="email">Email Address</Label>
                <Input id="email" type="email" placeholder="john@email.com" required />
              </div>
              <div>
                <Label htmlFor="address">Address</Label>
                <Input id="address" placeholder="123 Main St, City" />
              </div>
              <div className="flex gap-3 pt-4">
                <Button type="button" variant="outline" onClick={() => setAddPatientDialogOpen(false)} className="flex-1">
                  Cancel
                </Button>
                <Button type="submit" className="flex-1 bg-blue-600 hover:bg-blue-700">
                  Add Patient
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="bg-white border-slate-200">
        <div className="p-6 border-b border-slate-200">
          <div className="flex items-center gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input 
                placeholder="Search by name, phone, or email..." 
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
              <TableHead>Age</TableHead>
              <TableHead>Contact</TableHead>
              <TableHead>Last Visit</TableHead>
              <TableHead>Total Visits</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {patients.map((patient) => (
              <TableRow key={patient.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                      <span className="text-sm text-blue-700">
                        {patient.name.split(' ').map(n => n[0]).join('')}
                      </span>
                    </div>
                    <p className="text-slate-900">{patient.name}</p>
                  </div>
                </TableCell>
                <TableCell>
                  <p className="text-slate-700">{patient.age}</p>
                </TableCell>
                <TableCell>
                  <p className="text-slate-900">{patient.phone}</p>
                  <p className="text-sm text-slate-600">{patient.email}</p>
                </TableCell>
                <TableCell>
                  <p className="text-slate-700">{patient.lastVisit}</p>
                </TableCell>
                <TableCell>
                  <p className="text-slate-700">{patient.visits}</p>
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className={getStatusColor(patient.status)}>
                    {patient.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedPatient(patient)}
                    className="gap-2"
                  >
                    <Eye className="w-4 h-4" />
                    View Profile
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      {selectedPatient && (
        <PatientProfile
          patient={selectedPatient}
          onClose={() => setSelectedPatient(null)}
        />
      )}
    </div>
  );
}