import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  Users,
  Zap,
  Plus,
  Search,
  Filter,
  Download,
  Calendar as CalendarIcon,
} from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { toast } from 'sonner@2.0.3';

const staffSalaries = [
  { id: 1, name: 'Dr. Ayesha Khan', role: 'Admin', salary: 'EGP 85,000', paymentDate: 'Nov 1, 2025', status: 'paid' },
  { id: 2, name: 'Dr. Ahmed Malik', role: 'Doctor', salary: 'EGP 72,000', paymentDate: 'Nov 1, 2025', status: 'paid' },
  { id: 3, name: 'Dr. Fatima Hassan', role: 'Doctor', salary: 'EGP 70,000', paymentDate: 'Nov 1, 2025', status: 'paid' },
  { id: 4, name: 'Javeria Butt', role: 'Receptionist', salary: 'EGP 38000', paymentDate: 'Nov 1, 2025', status: 'paid' },
  { id: 5, name: 'Danish Iqbal', role: 'Assistant', salary: 'EGP 35,000', paymentDate: 'Nov 1, 2025', status: 'paid' },
];

const utilityBills = [
  { id: 1, category: 'Electricity', vendor: 'K-Electric', amount: 'EGP 125,000', dueDate: 'Nov 25, 2025', status: 'pending' },
  { id: 2, category: 'Water', vendor: 'Karachi Water Board', amount: 'EGP 18,000', dueDate: 'Nov 20, 2025', status: 'paid' },
  { id: 3, category: 'Internet', vendor: 'PTCL Fiber', amount: 'EGP 12,000', dueDate: 'Nov 15, 2025', status: 'paid' },
  { id: 4, category: 'Phone', vendor: 'Jazz Business', amount: 'EGP 9,500', dueDate: 'Nov 18, 2025', status: 'paid' },
  { id: 5, category: 'Medical Supplies', vendor: 'MediPak Supplies', amount: 'EGP 340,000', dueDate: 'Nov 30, 2025', status: 'pending' },
  { id: 6, category: 'Equipment Lease', vendor: 'MedTech Equipment', amount: 'EGP 220,000', dueDate: 'Nov 22, 2025', status: 'pending' },
  { id: 7, category: 'Software Licenses', vendor: 'ClinicSoft Pakistan', amount: 'EGP 45,000', dueDate: 'Nov 12, 2025', status: 'paid' },
  { id: 8, category: 'Rent', vendor: 'DHA Medical Plaza', amount: 'EGP 55,000', dueDate: 'Nov 1, 2025', status: 'paid' },
];

const revenueRecords = [
  { id: 1, date: 'Nov 18, 2025', service: 'Teeth Whitening', patient: 'Amina Yousaf', amount: 'EGP 25,000', method: 'Credit Card' },
  { id: 2, date: 'Nov 18, 2025', service: 'Dental Cleaning', patient: 'Hassan Ali', amount: 'EGP 15,000', method: 'Cash' },
  { id: 3, date: 'Nov 17, 2025', service: 'Lip Filler', patient: 'Maryam Khan', amount: 'EGP 45,000', method: 'Credit Card' },
  { id: 4, date: 'Nov 17, 2025', service: 'Botox Treatment', patient: 'Hira Rashid', amount: 'EGP 35,000', method: 'Credit Card' },
  { id: 5, date: 'Nov 16, 2025', service: 'Dental Implant', patient: 'Usman Farooq', amount: 'EGP 250,000', method: 'Bank Transfer' },
  { id: 6, date: 'Nov 16, 2025', service: 'Composite Bonding', patient: 'Omar Sheikh', amount: 'EGP 40,000', method: 'Credit Card' },
  { id: 7, date: 'Nov 15, 2025', service: 'Teeth Whitening', patient: 'Zainab Ahmed', amount: 'EGP 25,000', method: 'Credit Card' },
  { id: 8, date: 'Nov 15, 2025', service: 'Dermal Fillers', patient: 'Bilal Hussain', amount: 'EGP 55,000', method: 'Cash' },
];

export function AccountsManagement() {
  const [salaryDialogOpen, setSalaryDialogOpen] = useState(false);
  const [billDialogOpen, setBillDialogOpen] = useState(false);
  const [revenueDialogOpen, setRevenueDialogOpen] = useState(false);

  const handleAddSalaryRecord = (e: React.FormEvent) => {
    e.preventDefault();
    setSalaryDialogOpen(false);
    toast.success('Salary record added successfully');
  };

  const handleAddBill = (e: React.FormEvent) => {
    e.preventDefault();
    setBillDialogOpen(false);
    toast.success('Utility bill added successfully');
  };

  const handleAddRevenue = (e: React.FormEvent) => {
    e.preventDefault();
    setRevenueDialogOpen(false);
    toast.success('Revenue record added successfully');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
        return 'bg-green-100 text-green-700 border-green-200';
      case 'pending':
        return 'bg-orange-100 text-orange-700 border-orange-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const totalSalaries = staffSalaries.reduce((sum, staff) => sum + parseFloat(staff.salary.replace(/[EGP,\s]/g, '')), 0);
  const totalBills = utilityBills.reduce((sum, bill) => sum + parseFloat(bill.amount.replace(/[EGP,\s]/g, '')), 0);
  
  // Calculate monthly revenue (all records from November 2025)
  const monthlyRevenue = revenueRecords.reduce((sum, record) => sum + parseFloat(record.amount.replace(/[EGP,\s]/g, '')), 0);
  
  const netIncome = monthlyRevenue - (totalSalaries + totalBills);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-slate-900 mb-1">Accounts</h1>
          <p className="text-slate-600">Financial management and reporting</p>
        </div>
        <Button variant="outline" className="gap-2">
          <Download className="w-4 h-4" />
          Export Report
        </Button>
      </div>

      {/* Financial Summary Cards */}
      <div className="grid grid-cols-4 gap-6">
        <Card className="p-6 bg-white border-slate-200">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-green-600" />
            </div>
            <Badge className="bg-green-100 text-green-700 border-green-200">
              +12.5%
            </Badge>
          </div>
          <p className="text-3xl text-slate-900 mb-1">EGP {monthlyRevenue.toLocaleString()}</p>
          <p className="text-sm text-slate-600">Monthly Revenue</p>
        </Card>

        <Card className="p-6 bg-white border-slate-200">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
              <Users className="w-5 h-5 text-orange-600" />
            </div>
          </div>
          <p className="text-3xl text-slate-900 mb-1">EGP {totalSalaries.toLocaleString()}</p>
          <p className="text-sm text-slate-600">Staff Salaries (Monthly)</p>
        </Card>

        <Card className="p-6 bg-white border-slate-200">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Zap className="w-5 h-5 text-blue-600" />
            </div>
          </div>
          <p className="text-3xl text-slate-900 mb-1">EGP {totalBills.toLocaleString()}</p>
          <p className="text-sm text-slate-600">Utility Bills (Monthly)</p>
        </Card>

        <Card className="p-6 bg-white border-slate-200">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-purple-600" />
            </div>
            <Badge className="bg-purple-100 text-purple-700 border-purple-200">
              Net
            </Badge>
          </div>
          <p className="text-3xl text-slate-900 mb-1">EGP {netIncome.toLocaleString()}</p>
          <p className="text-sm text-slate-600">Net Income</p>
        </Card>
      </div>

      {/* Tabs for different sections */}
      <Tabs defaultValue="salaries" className="w-full">
        <TabsList className="mb-6">
          <TabsTrigger value="salaries">Staff Salaries</TabsTrigger>
          <TabsTrigger value="bills">Utility Bills</TabsTrigger>
          <TabsTrigger value="revenue">Revenue Records</TabsTrigger>
        </TabsList>

        {/* Staff Salaries Tab */}
        <TabsContent value="salaries">
          <Card className="bg-white border-slate-200">
            <div className="p-6 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-4 flex-1">
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input placeholder="Search staff..." className="pl-10 bg-slate-50" />
                </div>
                <Button variant="outline" className="gap-2">
                  <Filter className="w-4 h-4" />
                  Filter
                </Button>
              </div>
              <Dialog open={salaryDialogOpen} onOpenChange={setSalaryDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-blue-600 hover:bg-blue-700 gap-2">
                    <Plus className="w-4 h-4" />
                    Record Payment
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Record Salary Payment</DialogTitle>
                    <DialogDescription>Add a new salary payment record</DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleAddSalaryRecord} className="space-y-4">
                    <div>
                      <Label htmlFor="staff-member">Staff Member</Label>
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder="Select staff member" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="sarah">Dr. Ayesha Khan</SelectItem>
                          <SelectItem value="michael">Dr. Ahmad Malik</SelectItem>
                          <SelectItem value="emily">Dr. Fatima Hassan</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="amount">Amount ($)</Label>
                      <Input id="amount" type="number" placeholder="0.00" required />
                    </div>
                    <div>
                      <Label htmlFor="payment-date">Payment Date</Label>
                      <Input id="payment-date" type="date" required />
                    </div>
                    <div>
                      <Label htmlFor="payment-method">Payment Method</Label>
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder="Select method" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="bank">Bank Transfer</SelectItem>
                          <SelectItem value="check">Check</SelectItem>
                          <SelectItem value="cash">Cash</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex gap-3 pt-4">
                      <Button type="button" variant="outline" onClick={() => setSalaryDialogOpen(false)} className="flex-1">
                        Cancel
                      </Button>
                      <Button type="submit" className="flex-1 bg-blue-600 hover:bg-blue-700">
                        Add Record
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Staff Name</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Salary Amount</TableHead>
                  <TableHead>Payment Date</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {staffSalaries.map((staff) => (
                  <TableRow key={staff.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-blue-100 rounded-full flex items-center justify-center">
                          <span className="text-sm text-blue-700">
                            {staff.name.split(' ').map(n => n[0]).join('')}
                          </span>
                        </div>
                        <p className="text-slate-900">{staff.name}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <p className="text-slate-700">{staff.role}</p>
                    </TableCell>
                    <TableCell>
                      <p className="text-slate-900">{staff.salary}</p>
                    </TableCell>
                    <TableCell>
                      <p className="text-slate-700">{staff.paymentDate}</p>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={getStatusColor(staff.status)}>
                        {staff.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        {/* Utility Bills Tab */}
        <TabsContent value="bills">
          <Card className="bg-white border-slate-200">
            <div className="p-6 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-4 flex-1">
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input placeholder="Search bills..." className="pl-10 bg-slate-50" />
                </div>
                <Button variant="outline" className="gap-2">
                  <Filter className="w-4 h-4" />
                  Filter
                </Button>
              </div>
              <Dialog open={billDialogOpen} onOpenChange={setBillDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-blue-600 hover:bg-blue-700 gap-2">
                    <Plus className="w-4 h-4" />
                    Add Bill
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add Utility Bill</DialogTitle>
                    <DialogDescription>Record a new utility bill or expense</DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleAddBill} className="space-y-4">
                    <div>
                      <Label htmlFor="category">Category</Label>
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="electricity">Electricity</SelectItem>
                          <SelectItem value="water">Water</SelectItem>
                          <SelectItem value="internet">Internet</SelectItem>
                          <SelectItem value="phone">Phone</SelectItem>
                          <SelectItem value="supplies">Medical Supplies</SelectItem>
                          <SelectItem value="rent">Rent</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="vendor">Vendor</Label>
                      <Input id="vendor" placeholder="Vendor name" required />
                    </div>
                    <div>
                      <Label htmlFor="bill-amount">Amount ($)</Label>
                      <Input id="bill-amount" type="number" placeholder="0.00" required />
                    </div>
                    <div>
                      <Label htmlFor="due-date">Due Date</Label>
                      <Input id="due-date" type="date" required />
                    </div>
                    <div className="flex gap-3 pt-4">
                      <Button type="button" variant="outline" onClick={() => setBillDialogOpen(false)} className="flex-1">
                        Cancel
                      </Button>
                      <Button type="submit" className="flex-1 bg-blue-600 hover:bg-blue-700">
                        Add Bill
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Category</TableHead>
                  <TableHead>Vendor</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Due Date</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {utilityBills.map((bill) => (
                  <TableRow key={bill.id}>
                    <TableCell>
                      <p className="text-slate-900">{bill.category}</p>
                    </TableCell>
                    <TableCell>
                      <p className="text-slate-700">{bill.vendor}</p>
                    </TableCell>
                    <TableCell>
                      <p className="text-slate-900">{bill.amount}</p>
                    </TableCell>
                    <TableCell>
                      <p className="text-slate-700">{bill.dueDate}</p>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={getStatusColor(bill.status)}>
                        {bill.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        {/* Revenue Records Tab */}
        <TabsContent value="revenue">
          <Card className="bg-white border-slate-200">
            <div className="p-6 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-4 flex-1">
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input placeholder="Search revenue records..." className="pl-10 bg-slate-50" />
                </div>
                <Button variant="outline" className="gap-2">
                  <Filter className="w-4 h-4" />
                  Filter
                </Button>
              </div>
              <Dialog open={revenueDialogOpen} onOpenChange={setRevenueDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-blue-600 hover:bg-blue-700 gap-2">
                    <Plus className="w-4 h-4" />
                    Add Revenue
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add Revenue Record</DialogTitle>
                    <DialogDescription>Record a new payment or income</DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleAddRevenue} className="space-y-4">
                    <div>
                      <Label htmlFor="rev-service">Service</Label>
                      <Input id="rev-service" placeholder="Service name" required />
                    </div>
                    <div>
                      <Label htmlFor="patient-name">Patient Name</Label>
                      <Input id="patient-name" placeholder="Patient name" required />
                    </div>
                    <div>
                      <Label htmlFor="rev-amount">Amount ($)</Label>
                      <Input id="rev-amount" type="number" placeholder="0.00" required />
                    </div>
                    <div>
                      <Label htmlFor="payment-method-rev">Payment Method</Label>
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder="Select method" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="credit">Debit Card</SelectItem>
                          <SelectItem value="cash">Cash</SelectItem>
                          <SelectItem value="bank">Bank Transfer</SelectItem>
                          <SelectItem value="insurance">Insurance</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="rev-date">Date</Label>
                      <Input id="rev-date" type="date" required />
                    </div>
                    <div className="flex gap-3 pt-4">
                      <Button type="button" variant="outline" onClick={() => setRevenueDialogOpen(false)} className="flex-1">
                        Cancel
                      </Button>
                      <Button type="submit" className="flex-1 bg-blue-600 hover:bg-blue-700">
                        Add Record
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Service</TableHead>
                  <TableHead>Patient</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Payment Method</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {revenueRecords.map((record) => (
                  <TableRow key={record.id}>
                    <TableCell>
                      <p className="text-slate-700">{record.date}</p>
                    </TableCell>
                    <TableCell>
                      <p className="text-slate-900">{record.service}</p>
                    </TableCell>
                    <TableCell>
                      <p className="text-slate-700">{record.patient}</p>
                    </TableCell>
                    <TableCell>
                      <p className="text-slate-900">{record.amount}</p>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="bg-slate-100 text-slate-700 border-slate-200">
                        {record.method}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}