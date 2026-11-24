import { useState } from 'react';
import { Button } from '../components/ui/button';

export function AppointmentNotes({ note, onSave }: { note: string; onSave: (value: string) => void }) {
  const savedNote = note === 'No appointment notes added.' ? '' : note;
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(savedNote);
  return <section className="space-y-3" aria-label="Appointment notes">
    <div className="flex items-center justify-between gap-3">
      <h3 className="font-medium">Appointment notes</h3>
      {!editing && <Button variant="outline" size="sm" onClick={() => { setDraft(savedNote); setEditing(true); }}>{savedNote ? 'Edit notes' : 'Add notes'}</Button>}
    </div>
    {editing ? <form className="space-y-3" onSubmit={event => { event.preventDefault(); onSave(draft.trim()); setEditing(false); }}>
      <label htmlFor="appointment-notes" className="text-sm text-slate-600">Notes for this appointment</label>
      <textarea autoFocus id="appointment-notes" value={draft} onChange={event => setDraft(event.target.value)} rows={5} maxLength={4000} className="block w-full rounded-lg border border-slate-200 bg-white p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Add visit details, observations, or follow-up notes…" />
      <div className="flex justify-end gap-3"><Button variant="outline" type="button" onClick={() => { setDraft(savedNote); setEditing(false); }}>Cancel</Button><Button className="bg-blue-600 hover:bg-blue-700" type="submit">Save notes</Button></div>
    </form> : <p className="text-sm text-slate-600 whitespace-pre-wrap break-words">{savedNote || 'No notes yet. Add notes for this appointment.'}</p>}
  </section>;
}
