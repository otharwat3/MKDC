import { Bell, Search, HelpCircle } from 'lucide-react';
import { Input } from './ui/input';
import { Badge } from './ui/badge';

export function Topbar() {
  return (
    <div className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6">
      <div className="flex-1 max-w-xl">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input 
            placeholder="Search patients, appointments, invoices..." 
            className="pl-10 bg-slate-50 border-slate-200"
          />
        </div>
      </div>
      
      <div className="flex items-center gap-4">
        <button className="p-2 hover:bg-slate-50 rounded-lg transition-colors">
          <HelpCircle className="w-5 h-5 text-slate-600" />
        </button>
        
        <button className="relative p-2 hover:bg-slate-50 rounded-lg transition-colors">
          <Bell className="w-5 h-5 text-slate-600" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full"></span>
        </button>
        
        <div className="pl-4 border-l border-slate-200">
          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
            WhatsApp Connected
          </Badge>
        </div>
      </div>
    </div>
  );
}
