import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { Search, Filter, Plus, Eye, Edit } from 'lucide-react';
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
import { Textarea } from '../ui/textarea';
import { toast } from 'sonner@2.0.3';

const treatments = [
  { 
    id: 1, 
    name: 'Teeth Whitening', 
    category: 'Cosmetic', 
    duration: '60 mins', 
    price: '$250', 
    popularity: 'high',
    description: 'Professional teeth whitening for a brighter smile'
  },
  { 
    id: 2, 
    name: 'Dental Implant', 
    category: 'Restorative', 
    duration: '90 mins', 
    price: '$2,500', 
    popularity: 'medium',
    description: 'Permanent tooth replacement solution'
  },
  { 
    id: 3, 
    name: 'Lip Filler', 
    category: 'Aesthetic', 
    duration: '30 mins', 
    price: '$450', 
    popularity: 'high',
    description: 'Hyaluronic acid fillers for fuller lips'
  },
  { 
    id: 4, 
    name: 'Routine Cleaning', 
    category: 'Preventive', 
    duration: '45 mins', 
    price: '$150', 
    popularity: 'high',
    description: 'Professional dental cleaning and checkup'
  },
  { 
    id: 5, 
    name: 'Botox Treatment', 
    category: 'Aesthetic', 
    duration: '20 mins', 
    price: '$350', 
    popularity: 'high',
    description: 'Wrinkle reduction and facial rejuvenation'
  },
  { 
    id: 6, 
    name: 'Dental Veneers', 
    category: 'Cosmetic', 
    duration: '120 mins', 
    price: '$1,200', 
    popularity: 'medium',
    description: 'Porcelain veneers for perfect smile'
  },
  { 
    id: 7, 
    name: 'Root Canal', 
    category: 'Restorative', 
    duration: '90 mins', 
    price: '$800', 
    popularity: 'low',
    description: 'Treatment for infected tooth pulp'
  },
  { 
    id: 8, 
    name: 'Teeth Scaling', 
    category: 'Preventive', 
    duration: '30 mins', 
    price: '$100', 
    popularity: 'medium',
    description: 'Deep cleaning to remove plaque and tartar'
  },
  { 
    id: 9, 
    name: 'Dermal Fillers', 
    category: 'Aesthetic', 
    duration: '45 mins', 
    price: '$550', 
    popularity: 'high',
    description: 'Facial volume restoration'
  },
  { 
    id: 10, 
    name: 'Composite Bonding', 
    category: 'Cosmetic', 
    duration: '60 mins', 
    price: '$400', 
    popularity: 'medium',
    description: 'Tooth-colored resin to repair teeth'
  },
];

export function TreatmentsList() {
  const [selectedTreatment, setSelectedTreatment] = useState<any>(null);
  const [addServiceDialogOpen, setAddServiceDialogOpen] = useState(false);

  const handleAddService = (e: React.FormEvent) => {
    e.preventDefault();
    setAddServiceDialogOpen(false);
    toast.success('Service added successfully');
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'Cosmetic':
        return 'bg-purple-100 text-purple-700 border-purple-200';
      case 'Aesthetic':
        return 'bg-pink-100 text-pink-700 border-pink-200';
      case 'Preventive':
        return 'bg-green-100 text-green-700 border-green-200';
      case 'Restorative':
        return 'bg-blue-100 text-blue-700 border-blue-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const getPopularityColor = (popularity: string) => {
    switch (popularity) {
      case 'high':
        return 'bg-green-100 text-green-700 border-green-200';
      case 'medium':
        return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'low':
        return 'bg-slate-100 text-slate-700 border-slate-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-slate-900 mb-1">Treatments & Services</h1>
          <p className="text-slate-600">Manage clinic services and pricing</p>
        </div>
        <Dialog open={addServiceDialogOpen} onOpenChange={setAddServiceDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-blue-600 hover:bg-blue-700 gap-2">
              <Plus className="w-4 h-4" />
              Add New Service
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Service</DialogTitle>
              <DialogDescription>Create a new treatment or service offering</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleAddService} className="space-y-4">
              <div>
                <Label htmlFor="service-name">Service Name</Label>
                <Input id="service-name" placeholder="e.g., Teeth Whitening" required />
              </div>
              <div>
                <Label htmlFor="category">Category</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cosmetic">Cosmetic</SelectItem>
                    <SelectItem value="aesthetic">Aesthetic</SelectItem>
                    <SelectItem value="preventive">Preventive</SelectItem>
                    <SelectItem value="restorative">Restorative</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="duration">Duration (mins)</Label>
                  <Input id="duration" type="number" placeholder="60" required />
                </div>
                <div>
                  <Label htmlFor="price">Price ($)</Label>
                  <Input id="price" type="number" placeholder="250" required />
                </div>
              </div>
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea id="description" placeholder="Brief description of the service" rows={3} />
              </div>
              <div className="flex gap-3 pt-4">
                <Button type="button" variant="outline" onClick={() => setAddServiceDialogOpen(false)} className="flex-1">
                  Cancel
                </Button>
                <Button type="submit" className="flex-1 bg-blue-600 hover:bg-blue-700">
                  Add Service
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
                placeholder="Search services..." 
                className="pl-10 bg-slate-50"
              />
            </div>
            <Button variant="outline" className="gap-2">
              <Filter className="w-4 h-4" />
              Filter by Category
            </Button>
          </div>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Service Name</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Duration</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Popularity</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {treatments.map((treatment) => (
              <TableRow key={treatment.id}>
                <TableCell>
                  <div>
                    <p className="text-slate-900">{treatment.name}</p>
                    <p className="text-sm text-slate-600">{treatment.description}</p>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className={getCategoryColor(treatment.category)}>
                    {treatment.category}
                  </Badge>
                </TableCell>
                <TableCell>
                  <p className="text-slate-700">{treatment.duration}</p>
                </TableCell>
                <TableCell>
                  <p className="text-slate-900">{treatment.price}</p>
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className={getPopularityColor(treatment.popularity)}>
                    {treatment.popularity}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setSelectedTreatment(treatment)}
                      className="h-8 w-8 p-0"
                    >
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                      <Edit className="w-4 h-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      {/* Service Stats */}
      <div className="grid grid-cols-4 gap-6">
        <Card className="p-6 bg-white border-slate-200">
          <p className="text-sm text-slate-600 mb-2">Total Services</p>
          <p className="text-3xl text-slate-900">{treatments.length}</p>
        </Card>
        <Card className="p-6 bg-white border-slate-200">
          <p className="text-sm text-slate-600 mb-2">Most Popular</p>
          <p className="text-slate-900">Teeth Whitening</p>
        </Card>
        <Card className="p-6 bg-white border-slate-200">
          <p className="text-sm text-slate-600 mb-2">Avg. Price</p>
          <p className="text-3xl text-slate-900">$580</p>
        </Card>
        <Card className="p-6 bg-white border-slate-200">
          <p className="text-sm text-slate-600 mb-2">Revenue This Month</p>
          <p className="text-3xl text-slate-900">$42,500</p>
        </Card>
      </div>
    </div>
  );
}