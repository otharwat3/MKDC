import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { Switch } from '../ui/switch';
import { 
  Users, 
  Clock, 
  MessageSquare, 
  Shield,
  Plus,
  Edit,
  Trash2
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
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { toast } from 'sonner@2.0.3';

const staffMembers = [
  { id: 1, name: 'Dr. Ayesha Khan', role: 'Admin', email: 'ayesha.khan@dentai.com', status: 'active', permissions: 'Full Access' },
  { id: 2, name: 'Dr. Ahmed Malik', role: 'Doctor', email: 'ahmad.malik@dentai.com', status: 'active', permissions: 'Limited' },
  { id: 3, name: 'Dr. Fatima Hassan', role: 'Doctor', email: 'fatima.hassan@dentai.com', status: 'active', permissions: 'Limited' },
  { id: 4, name: 'Javeria Butt', role: 'Receptionist', email: 'javeria.butt@dentai.com', status: 'active', permissions: 'Basic' },
  { id: 5, name: 'Danish Iqbal', role: 'Assistant', email: 'danish.iqbal@dentai.com', status: 'active', permissions: 'Basic' },
];

const clinicHours = [
  { day: 'Monday', open: '09:00 AM', close: '06:00 PM', enabled: true },
  { day: 'Tuesday', open: '09:00 AM', close: '06:00 PM', enabled: true },
  { day: 'Wednesday', open: '09:00 AM', close: '06:00 PM', enabled: true },
  { day: 'Thursday', open: '09:00 AM', close: '08:00 PM', enabled: true },
  { day: 'Friday', open: '09:00 AM', close: '05:00 PM', enabled: true },
  { day: 'Saturday', open: '10:00 AM', close: '02:00 PM', enabled: true },
  { day: 'Sunday', open: 'Closed', close: 'Closed', enabled: false },
];

export function AdminSettings() {
  const [addStaffDialogOpen, setAddStaffDialogOpen] = useState(false);

  const handleAddStaff = (e: React.FormEvent) => {
    e.preventDefault();
    setAddStaffDialogOpen(false);
    toast.success('Staff member added successfully');
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-slate-900 mb-1">Admin Settings</h1>
        <p className="text-slate-600">Manage clinic settings and configurations</p>
      </div>

      {/* Staff Accounts */}
      <Card className="bg-white border-slate-200">
        <div className="p-6 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Users className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h2 className="text-slate-900">Staff Accounts</h2>
              <p className="text-sm text-slate-600">Manage team members and access</p>
            </div>
          </div>
          <Dialog open={addStaffDialogOpen} onOpenChange={setAddStaffDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-blue-600 hover:bg-blue-700 gap-2">
                <Plus className="w-4 h-4" />
                Add Staff Member
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Staff Member</DialogTitle>
                <DialogDescription>Create a new staff account with role and permissions</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleAddStaff} className="space-y-4">
                <div>
                  <Label htmlFor="staff-name">Full Name</Label>
                  <Input id="staff-name" placeholder="Dr. John Doe" required />
                </div>
                <div>
                  <Label htmlFor="role">Role</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="admin">Admin</SelectItem>
                      <SelectItem value="doctor">Doctor</SelectItem>
                      <SelectItem value="receptionist">Receptionist</SelectItem>
                      <SelectItem value="assistant">Assistant</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="staff-email">Email Address</Label>
                  <Input id="staff-email" type="email" placeholder="john@dentai.com" required />
                </div>
                <div>
                  <Label htmlFor="permissions">Permissions</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select permissions level" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="full">Full Access</SelectItem>
                      <SelectItem value="limited">Limited</SelectItem>
                      <SelectItem value="basic">Basic</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex gap-3 pt-4">
                  <Button type="button" variant="outline" onClick={() => setAddStaffDialogOpen(false)} className="flex-1">
                    Cancel
                  </Button>
                  <Button type="submit" className="flex-1 bg-blue-600 hover:bg-blue-700">
                    Add Staff Member
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Permissions</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {staffMembers.map((staff) => (
              <TableRow key={staff.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-slate-200 rounded-full flex items-center justify-center">
                      <span className="text-sm text-slate-700">
                        {staff.name.split(' ').map(n => n[0]).join('')}
                      </span>
                    </div>
                    <p className="text-slate-900">{staff.name}</p>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                    {staff.role}
                  </Badge>
                </TableCell>
                <TableCell>
                  <p className="text-slate-700">{staff.email}</p>
                </TableCell>
                <TableCell>
                  <p className="text-slate-700">{staff.permissions}</p>
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className="bg-green-100 text-green-700 border-green-200">
                    {staff.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-2">
                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-red-600 hover:text-red-700">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      {/* Clinic Hours */}
      <Card className="bg-white border-slate-200">
        <div className="p-6 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <Clock className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <h2 className="text-slate-900">Clinic Hours</h2>
              <p className="text-sm text-slate-600">Set your operating hours</p>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-3">
          {clinicHours.map((schedule, index) => (
            <div key={index} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
              <div className="flex items-center gap-4 flex-1">
                <p className="w-28 text-slate-900">{schedule.day}</p>
                <div className="flex items-center gap-3">
                  <Input 
                    value={schedule.open} 
                    disabled={!schedule.enabled}
                    className="w-32"
                  />
                  <span className="text-slate-600">to</span>
                  <Input 
                    value={schedule.close} 
                    disabled={!schedule.enabled}
                    className="w-32"
                  />
                </div>
              </div>
              <Switch defaultChecked={schedule.enabled} />
            </div>
          ))}
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-6">
        {/* WhatsApp API Settings */}
        <Card className="bg-white border-slate-200">
          <div className="p-6 border-b border-slate-200 flex items-center gap-3">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <MessageSquare className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <h2 className="text-slate-900">WhatsApp API</h2>
              <p className="text-sm text-slate-600">Connect your WhatsApp Business</p>
            </div>
          </div>

          <div className="p-6 space-y-4">
            <div>
              <label className="text-sm text-slate-700 mb-2 block">Phone Number</label>
              <Input value="+92 3000 94486611" />
            </div>
            <div>
              <label className="text-sm text-slate-700 mb-2 block">API Key</label>
              <Input type="password" value="sk_live_xxxxxxxxxxxxxxxxx" />
            </div>
            <div>
              <label className="text-sm text-slate-700 mb-2 block">Webhook URL</label>
              <Input value="https://dentai.com/api/webhook" />
            </div>
            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg border border-green-200">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span className="text-sm text-green-700">Connected</span>
              </div>
              <Badge className="bg-green-100 text-green-700 border-green-200">
                Active
              </Badge>
            </div>
            <Button className="w-full bg-blue-600 hover:bg-blue-700">
              Update Settings
            </Button>
          </div>
        </Card>

        {/* Security & Permissions */}
        <Card className="bg-white border-slate-200">
          <div className="p-6 border-b border-slate-200 flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <Shield className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <h2 className="text-slate-900">Security & Permissions</h2>
              <p className="text-sm text-slate-600">Manage access controls</p>
            </div>
          </div>

          <div className="p-6 space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-900 mb-1">Two-Factor Authentication</p>
                <p className="text-sm text-slate-600">Require 2FA for all staff</p>
              </div>
              <Switch defaultChecked />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-900 mb-1">Data Encryption</p>
                <p className="text-sm text-slate-600">Encrypt patient data at rest</p>
              </div>
              <Switch defaultChecked />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-900 mb-1">Activity Logging</p>
                <p className="text-sm text-slate-600">Track all system activities</p>
              </div>
              <Switch defaultChecked />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-900 mb-1">Auto Logout</p>
                <p className="text-sm text-slate-600">Logout after 30 mins of inactivity</p>
              </div>
              <Switch />
            </div>
            <Button variant="outline" className="w-full">
              View Security Logs
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}