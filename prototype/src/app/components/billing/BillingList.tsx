import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { Search, Filter, Download, Eye } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../ui/table';

const invoices = [
  { id: 'INV-001234', patient: 'Amina Yousaf', service: 'Teeth Whitening', date: 'Nov 10, 2025', amount: 'EGP 25,000', status: 'paid', method: 'Credit Card' },
  { id: 'INV-001235', patient: 'Hassan Ali', service: 'Dental Implant', date: 'Nov 9, 2025', amount: 'EGP 250,000', status: 'paid', method: 'Bank Transfer' },
  { id: 'INV-001236', patient: 'Zainab Ahmed', service: 'Lip Filler', date: 'Nov 8, 2025', amount: 'EGP 45,000', status: 'pending', method: 'Cash' },
  { id: 'INV-001237', patient: 'Usman Farooq', service: 'Routine Cleaning', date: 'Nov 7, 2025', amount: 'EGP 15,000', status: 'paid', method: 'Credit Card' },
  { id: 'INV-001238', patient: 'Maryam Khan', service: 'Botox Treatment', date: 'Nov 5, 2025', amount: 'EGP 35,000', status: 'paid', method: 'Credit Card' },
  { id: 'INV-001239', patient: 'Bilal Hussain', service: 'Dental Veneers', date: 'Nov 4, 2025', amount: 'EGP 120,000', status: 'overdue', method: 'Bank Transfer' },
  { id: 'INV-001240', patient: 'Hira Rashid', service: 'Root Canal', date: 'Nov 3, 2025', amount: 'EGP 80,000', status: 'paid', method: 'Insurance' },
  { id: 'INV-001241', patient: 'Omar Sheikh', service: 'Teeth Scaling', date: 'Nov 2, 2025', amount: 'EGP 10,000', status: 'paid', method: 'Cash' },
  { id: 'INV-001242', patient: 'Sana Malik', service: 'Dermal Fillers', date: 'Nov 1, 2025', amount: 'EGP 55,000', status: 'pending', method: 'Credit Card' },
  { id: 'INV-001243', patient: 'Ibrahim Akhtar', service: 'Composite Bonding', date: 'Oct 30, 2025', amount: 'EGP 40,000', status: 'paid', method: 'Credit Card' },
];

export function BillingList() {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
        return 'bg-green-100 text-green-700 border-green-200';
      case 'pending':
        return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'overdue':
        return 'bg-red-100 text-red-700 border-red-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const totalRevenue = invoices.reduce((sum, inv) => {
    return sum + parseFloat(inv.amount.replace(/[EGP,\s]/g, ''));
  }, 0);

  const paidInvoices = invoices.filter(inv => inv.status === 'paid').length;
  const pendingAmount = invoices
    .filter(inv => inv.status === 'pending' || inv.status === 'overdue')
    .reduce((sum, inv) => sum + parseFloat(inv.amount.replace(/[EGP,\s]/g, '')), 0);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-slate-900 mb-1">Billing & Invoices</h1>
          <p className="text-slate-600">Manage payments and financial records</p>
        </div>
        <Button className="bg-blue-600 hover:bg-blue-700 gap-2">
          <Download className="w-4 h-4" />
          Export Report
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-6">
        <Card className="p-6 bg-white border-slate-200">
          <p className="text-sm text-slate-600 mb-2">Total Revenue</p>
          <p className="text-3xl text-slate-900">EGP {totalRevenue.toLocaleString()}</p>
          <p className="text-xs text-green-600 mt-1">+12% from last month</p>
        </Card>
        <Card className="p-6 bg-white border-slate-200">
          <p className="text-sm text-slate-600 mb-2">Paid Invoices</p>
          <p className="text-3xl text-slate-900">{paidInvoices}</p>
          <p className="text-xs text-slate-600 mt-1">of {invoices.length} total</p>
        </Card>
        <Card className="p-6 bg-white border-slate-200">
          <p className="text-sm text-slate-600 mb-2">Pending Amount</p>
          <p className="text-3xl text-slate-900">EGP {pendingAmount.toLocaleString()}</p>
          <p className="text-xs text-orange-600 mt-1">Requires follow-up</p>
        </Card>
        <Card className="p-6 bg-white border-slate-200">
          <p className="text-sm text-slate-600 mb-2">This Week</p>
          <p className="text-3xl text-slate-900">EGP 525,000</p>
          <p className="text-xs text-green-600 mt-1">+18% from last week</p>
        </Card>
      </div>

      <Card className="bg-white border-slate-200">
        <div className="p-6 border-b border-slate-200">
          <div className="flex items-center gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input 
                placeholder="Search by invoice ID, patient, or service..." 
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
              <TableHead>Invoice ID</TableHead>
              <TableHead>Patient Name</TableHead>
              <TableHead>Service</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Payment Method</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {invoices.map((invoice) => (
              <TableRow key={invoice.id}>
                <TableCell>
                  <p className="text-slate-900 font-mono text-sm">{invoice.id}</p>
                </TableCell>
                <TableCell>
                  <p className="text-slate-900">{invoice.patient}</p>
                </TableCell>
                <TableCell>
                  <p className="text-slate-700">{invoice.service}</p>
                </TableCell>
                <TableCell>
                  <p className="text-slate-700">{invoice.date}</p>
                </TableCell>
                <TableCell>
                  <p className="text-slate-900">{invoice.amount}</p>
                </TableCell>
                <TableCell>
                  <p className="text-slate-700">{invoice.method}</p>
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className={getStatusColor(invoice.status)}>
                    {invoice.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-2">
                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                      <Download className="w-4 h-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}