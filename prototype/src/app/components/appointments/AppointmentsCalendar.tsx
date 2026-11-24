import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';

const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const calendarData = [
  { date: 10, appointments: 5 },
  { date: 11, appointments: 8 },
  { date: 12, appointments: 6 },
  { date: 13, appointments: 7 },
  { date: 14, appointments: 12, isToday: true },
  { date: 15, appointments: 9 },
  { date: 16, appointments: 4 },
  { date: 17, appointments: 0 },
  { date: 18, appointments: 8 },
  { date: 19, appointments: 6 },
  { date: 20, appointments: 10 },
  { date: 21, appointments: 7 },
  { date: 22, appointments: 5 },
  { date: 23, appointments: 0 },
];

const weekAppointments = [
  { day: 'Monday', date: 'Nov 11', slots: [
    { time: '09:00 AM', patient: 'John Doe', service: 'Cleaning' },
    { time: '10:30 AM', patient: 'Jane Smith', service: 'Whitening' },
    { time: '02:00 PM', patient: 'Bob Johnson', service: 'Checkup' },
  ]},
  { day: 'Tuesday', date: 'Nov 12', slots: [
    { time: '09:30 AM', patient: 'Alice Brown', service: 'Fillers' },
    { time: '11:00 AM', patient: 'Charlie Davis', service: 'Implant' },
  ]},
  { day: 'Wednesday', date: 'Nov 13', slots: [
    { time: '10:00 AM', patient: 'Emma Wilson', service: 'Botox' },
    { time: '01:00 PM', patient: 'Frank Miller', service: 'Veneers' },
    { time: '03:00 PM', patient: 'Grace Lee', service: 'Cleaning' },
  ]},
  { day: 'Thursday', date: 'Nov 14', slots: [
    { time: '09:00 AM', patient: 'Henry Clark', service: 'Root Canal' },
    { time: '11:30 AM', patient: 'Ivy Martinez', service: 'Whitening' },
    { time: '02:30 PM', patient: 'Jack Taylor', service: 'Checkup' },
    { time: '04:00 PM', patient: 'Kate Anderson', service: 'Fillers' },
  ]},
  { day: 'Friday', date: 'Nov 15', slots: [
    { time: '10:00 AM', patient: 'Liam White', service: 'Cleaning' },
    { time: '01:00 PM', patient: 'Mia Garcia', service: 'Bonding' },
  ]},
];

export function AppointmentsCalendar() {
  const [viewMode, setViewMode] = useState<'week' | 'month'>('week');

  return (
    <div className="space-y-6">
      <Card className="bg-white border-slate-200">
        <div className="p-6 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="outline" size="sm">
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <h2 className="text-slate-900">November 2025</h2>
            <Button variant="outline" size="sm">
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
          <div className="flex gap-2 bg-slate-50 border border-slate-200 rounded-lg p-1">
            <button
              onClick={() => setViewMode('week')}
              className={`px-4 py-1.5 rounded text-sm transition-colors ${
                viewMode === 'week' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              Week
            </button>
            <button
              onClick={() => setViewMode('month')}
              className={`px-4 py-1.5 rounded text-sm transition-colors ${
                viewMode === 'month' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              Month
            </button>
          </div>
        </div>

        {viewMode === 'month' ? (
          <div className="p-6">
            <div className="grid grid-cols-7 gap-4 mb-4">
              {daysOfWeek.map((day) => (
                <div key={day} className="text-center text-sm text-slate-600 pb-2">
                  {day}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-4">
              {calendarData.map((day, index) => (
                <div
                  key={index}
                  className={`aspect-square border rounded-lg p-3 cursor-pointer transition-all ${
                    day.isToday 
                      ? 'border-blue-600 bg-blue-50' 
                      : 'border-slate-200 hover:border-blue-300 bg-white'
                  }`}
                >
                  <div className="flex flex-col h-full">
                    <span className={`text-sm mb-2 ${day.isToday ? 'text-blue-600' : 'text-slate-900'}`}>
                      {day.date}
                    </span>
                    {day.appointments > 0 && (
                      <div className="mt-auto">
                        <Badge 
                          variant="outline" 
                          className={`text-xs ${
                            day.isToday 
                              ? 'bg-blue-600 text-white border-blue-600' 
                              : 'bg-slate-100 text-slate-700 border-slate-200'
                          }`}
                        >
                          {day.appointments} appts
                        </Badge>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="p-6">
            <div className="grid grid-cols-5 gap-4">
              {weekAppointments.map((dayData, index) => (
                <div key={index} className="space-y-3">
                  <div className="pb-3 border-b border-slate-200">
                    <p className="text-slate-900">{dayData.day}</p>
                    <p className="text-sm text-slate-600">{dayData.date}</p>
                  </div>
                  <div className="space-y-2">
                    {dayData.slots.map((slot, slotIndex) => (
                      <div 
                        key={slotIndex}
                        className="p-3 bg-blue-50 border border-blue-200 rounded-lg cursor-pointer hover:bg-blue-100 transition-colors"
                      >
                        <p className="text-xs text-blue-600 mb-1">{slot.time}</p>
                        <p className="text-sm text-slate-900">{slot.patient}</p>
                        <p className="text-xs text-slate-600">{slot.service}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
